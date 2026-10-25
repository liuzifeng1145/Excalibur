"""Synthetic AIDA64 / HWiNFO shared-memory fixtures.

Creates the two named shared-memory blocks that the Excαlibur Windows agent reads,
so the parsers can be verified end-to-end on a machine without (or before) the
real applications are running.

    python tools/fixtures.py [seconds]

HWiNFO's real block lives in the Global\\ namespace (created by an elevated
process); a normal user can create it in the session namespace, and the agent
falls back to the un-prefixed name, which is exactly what this script exercises.
"""
import ctypes
import mmap
import struct
import sys
import time

HOLD_SECONDS = int(sys.argv[1]) if len(sys.argv) > 1 else 60

AIDA_XML = (
    "<sys><id>SCPUCLK</id><label>CPU Clock</label><value>3100</value></sys>"
    "<sys><id>SCPUUTI</id><label>CPU Utilization</label><value>42</value></sys>"
    "<sys><id>SMEMUTI</id><label>Memory Utilization</label><value>51</value></sys>"
    "<sys><id>SMEMSPEED</id><label>Memory Speed</label><value>1600</value></sys>"
    "<sys><id>SGPU1UTI</id><label>GPU1 Utilization</label><value>37</value></sys>"
    "<sys><id>SGPU1CLK</id><label>GPU1 Clock</label><value>1515</value></sys>"
    "<temp><id>TCPU</id><label>CPU</label><value>61</value></temp>"
    "<temp><id>TCPUPKG</id><label>CPU Package</label><value>63</value></temp>"
    "<temp><id>TCC-1-1</id><label>CPU Core #1</label><value>59</value></temp>"
    "<temp><id>TCC-1-2</id><label>CPU Core #2</label><value>60</value></temp>"
    "<temp><id>TMOBO</id><label>Motherboard</label><value>35</value></temp>"
    "<temp><id>TGPU1</id><label>GPU1</label><value>48</value></temp>"
    "<temp><id>TGPU1HOT</id><label>GPU1 Hotspot</label><value>62</value></temp>"
    "<temp><id>THDD1</id><label>SSD</label><value>41</value></temp>"
    "<fan><id>FCPU</id><label>CPU</label><value>1520</value></fan>"
    "<fan><id>FGPU1</id><label>GPU1</label><value>1180</value></fan>"
    "<volt><id>VCPU</id><label>CPU Core</label><value>1.048</value></volt>"
    "<volt><id>VP12V</id><label>+12 V</label><value>12.096</value></volt>"
    "<pwr><id>PCPUPKG</id><label>CPU Package</label><value>95.2</value></pwr>"
    "<pwr><id>PGPU1</id><label>GPU1</label><value>112.5</value></pwr>"
).encode("ascii") + b"\x00"

SENSOR_SIZE = 264
ENTRY_SIZE = 320
HEADER_SIZE = 48
MAGIC = 0x53695748


def pad(text, size):
    raw = text.encode("cp1252", errors="replace")[: size - 1]
    return raw + b"\x00" * (size - len(raw))


def build_hwinfo():
    sensors = [
        ("CPU [#0]: Intel Xeon E5-2696 v2", "CPU"),
        ("GPU [#0]: NVIDIA GeForce RTX 2080", "GPU"),
        ("Drive: SAMSUNG SSD", "Drive"),
    ]
    readings = [
        # (type, sensor index, name, unit, value)
        (7, 0, "Total CPU Usage", "%", 41.0),
        (1, 0, "CPU Package", "°C", 63.0),
        (1, 0, "Core Temperatures", "°C", 59.0),
        (6, 0, "Core Clocks", "MHz", 3100.0),
        (5, 0, "CPU Package Power", "W", 94.0),
        (7, 1, "GPU Core Load", "%", 36.0),
        (1, 1, "GPU Temperature", "°C", 47.0),
        (1, 1, "GPU Hot Spot", "°C", 61.0),
        (6, 1, "GPU Core Clock", "MHz", 1515.0),
        (5, 1, "GPU Power", "W", 110.0),
        (3, 1, "GPU Fan", "RPM", 1200.0),
        (1, 2, "Drive Temperature", "°C", 40.0),
    ]

    sensor_bytes = bytearray(SENSOR_SIZE * len(sensors))
    for i, (name, _group) in enumerate(sensors):
        base = i * SENSOR_SIZE
        struct.pack_into("<II", sensor_bytes, base, i, 0)
        sensor_bytes[base + 8: base + 8 + 128] = pad(name, 128)
        sensor_bytes[base + 136: base + 136 + 128] = pad(name, 128)

    entry_bytes = bytearray(ENTRY_SIZE * len(readings))
    for i, (stype, sensor_index, name, unit, value) in enumerate(readings):
        base = i * ENTRY_SIZE
        struct.pack_into("<III", entry_bytes, base, stype, sensor_index, i)
        entry_bytes[base + 12: base + 12 + 128] = pad(name, 128)
        entry_bytes[base + 140: base + 140 + 128] = pad(name, 128)
        entry_bytes[base + 268: base + 268 + 16] = pad(unit, 16)
        struct.pack_into("<dddd", entry_bytes, base + 284, value, value, value, value)

    sensor_off = HEADER_SIZE
    entry_off = sensor_off + len(sensor_bytes)
    header = struct.pack(
        "<IIIqIIIIIII",
        MAGIC, 0x2E, 0x0002, int(time.time()),
        sensor_off, SENSOR_SIZE, len(sensors),
        entry_off, ENTRY_SIZE, len(readings), 2000,
    )
    return header + bytes(sensor_bytes) + bytes(entry_bytes)


def main():
    created = []

    aida_size = max(10 * 1024, len(AIDA_XML) + 16)
    aida = mmap.mmap(-1, aida_size, tagname="AIDA64_SensorValues")
    aida.seek(0)
    aida.write(AIDA_XML)
    created.append(("AIDA64_SensorValues", aida))

    blob = build_hwinfo()
    hwinfo = mmap.mmap(-1, len(blob), tagname="HWiNFO_SENS_SM2")
    hwinfo.seek(0)
    hwinfo.write(blob)
    created.append(("HWiNFO_SENS_SM2", hwinfo))

    print("fixtures ready:", ", ".join(name for name, _ in created))
    print("holding for", HOLD_SECONDS, "seconds")
    try:
        time.sleep(HOLD_SECONDS)
    finally:
        for _, mapping in created:
            mapping.close()


if __name__ == "__main__":
    main()
