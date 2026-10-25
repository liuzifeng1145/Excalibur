"""Fill the remaining Japanese strings (keyed by resource name).

「少片假名、多汉字/和语」の方針で、必要な箇所だけカタカナを残す。
未登録キーは中国語へフォールバックする（Android の標準動作）。
"""
import pathlib
import re

RES = pathlib.Path(__file__).resolve().parents[1] / "apps" / "android" / "app" / "src" / "main" / "res"
ZH = RES / "values" / "strings.xml"
JA = RES / "values-ja" / "strings.xml"

MORE = {
    "app_name": "Excαlibur",
    "action_connecting": "接続中…",
    "action_retry": "再試行",
    "action_remove": "削除",
    "action_close": "閉じる",
    "action_back": "戻る",
    "action_open_browser": "ブラウザで開く",
    "action_sign_in": "コードで接続",
    "action_sign_out": "ログアウト",
    "action_demo": "お試しアカウントを使う",
    "action_dismiss": "閉じる",
    "action_clear_search": "消去",
    "cd_open_settings": "設定を開く",
    "cd_back": "戻る",
    "cd_more": "その他",
    "cd_search": "検索",
    "cd_offline": "未接続",
    "cd_ring": "%1$s 使用率 %2$s%%",
    "status_offline": "未接続",
    "status_sleeping": "待機",
    "status_connecting": "接続中",
    "status_reconnecting": "再接続中",
    "status_connected": "接続済み",
    "status_disconnected": "切断",
    "devices_subtitle": "ハードウェアを見る",
    "devices_empty_title": "端末がありません",
    "devices_empty_body": "Excαlibur Agent を入れたパソコンを追加すると、リアルタイムの計測値が見られます。",
    "devices_last_seen": "最終 %1$s",
    "devices_never_seen": "未接続",
    "devices_count_online": "%1$d / %2$d 台が接続中",
    "devices_remove_title": "端末を削除しますか",
    "devices_remove_body": "「%1$s」をこの一覧から削除します。パソコン側の Agent には影響しません。",
    "devices_cached": "前回の値",
    "kind_lan": "同じ Wi-Fi",
    "kind_cloud": "遠隔",
    "add_lan_body": "同じ Wi-Fi につなぎ、Agent の画面に出る 4 桁の PIN を入力します。",
    "add_cloud_title": "遠隔アクセス（Wi-Fi 不要）",
    "add_cloud_body": "中継サーバー経由で、別のネットワークからも見られます。",
    "field_pin": "4 桁の PIN",
    "cloud_sign_in_title": "接続コードを入力",
    "cloud_code_label": "端末 ID",
    "cloud_waiting": "承認待ち…",
    "cloud_expired": "期限切れです。もう一度取得してください",
    "cloud_devices_title": "端末を選択",
    "cloud_no_devices": "このアカウントに端末がありません",
    "cloud_signed_in_as": "%1$s でログイン中",
    "add_demo_title": "お試しモード",
    "add_demo_body": "中継を AUTH=demo で起動したときのみ使えます（PIN 1337）。",
    "add_connected": "%1$s に接続しました",
    "error_host_required": "ホスト名か IP を入れてください",
    "error_pin_required": "PIN は 4 桁です",
    "error_relay_required": "中継先アドレスを入れてください",
    "error_unauthorized": "PIN が違います。パソコンで新しい PIN を確認してください",
    "error_network": "通信できません",
    "error_connection": "接続できません：%1$s",
    "error_timeout": "接続がタイムアウトしました。PIN を確認してください",
    "pin_expired_title": "PIN の期限切れ",
    "pin_expired_body": "パソコンのトレイメニューで新しい 4 桁 PIN を確認して、もう一度接続してください。",
    "detail_uptime": "稼働 %1$s",
    "detail_offline_hint": "下に引いて更新してください",
    "ring_cpu": "CPU",
    "ring_gpu": "GPU",
    "card_cpu": "CPU",
    "card_gpu": "GPU",
    "label_hotspot": "高温点",
    "label_used": "使用",
    "label_total": "合計",
    "label_cached": "予約",
    "net_total": "累計 ↓%1$s ↑%2$s",
    "net_interface": "%1$s ・ %2$s",
    "fans_empty": "冷却ファンがありません",
    "sources_degraded": "一部",
    "sources_primary": "現在のデータ元：%1$s",
    "sources_none": "データ元を検出できません",
    "gpu_absent": "GPU が見つかりません",
    "no_data": "データなし",
    "storage_used": "使用 %1$s",
    "storage_total": "全 %1$s",
    "cpu_cores": "%1$d コア / %2$d スレッド",
    "sensors_search": "計測値を検索",
    "sensors_empty": "一致する計測値がありません",
    "sensors_none": "計測値を受信していません",
    "sensors_group_other": "その他",
    "sensors_count": "%1$d 項目",
    "sensor_sheet_min": "最小",
    "sensor_sheet_avg": "平均",
    "sensor_sheet_max": "最大",
    "sensor_sheet_samples": "%1$d 件",
    "sensor_sheet_empty": "まだ記録がありません。",
    "processes_header": "%1$d 件・合計 %2$s%%",
    "processes_cpu": "CPU",
    "processes_pid": "PID %1$d",
    "processes_empty": "実行中のプロセスはありません",
    "history_1h": "1 時間",
    "history_24h": "24 時間",
    "history_cpu": "CPU 使用率",
    "history_gpu": "GPU 使用率",
    "history_loading": "読み込み中…",
    "history_empty": "履歴がありません",
    "history_step": "%1$d 秒ごと",
    "settings_account": "アカウント",
    "settings_signed_out": "未ログイン",
    "settings_relay_hint": "遠隔で使うときの中継先",
    "unit_celsius": "摂氏（°C）",
    "unit_fahrenheit": "華氏（°F）",
    "settings_alert_row": "警告 %1$s ・ 重大 %2$s",
    "threshold_cpu_temp": "CPU 温度",
    "threshold_gpu_temp": "GPU 温度",
    "settings_devices_count": "端末 %1$d 台",
    "about_protocol_value": "Excαlibur Protocol v1",
    "about_credit": "Excαlibur · Mili「Excαlibur」に捧ぐ",
    "about_tagline": "静かで正確なハードウェア監視。",
    "alert_warn": "警告",
    "alert_crit": "重大",
    "alert_info": "情報",
    "time_just_now": "たった今",
    "time_min_ago": "%1$d 分前",
    "time_hour_ago": "%1$d 時間前",
    "time_day_ago": "%1$d 日前",
    "uptime_dh": "%1$d 日 %2$d 時間",
    "uptime_hm": "%1$d 時間 %2$d 分",
    "uptime_m": "%1$d 分",
    "uptime_s": "%1$d 秒",
    "external_waiting": "ブラウザで「%1$s」のログインページを開きました。承認後に自動で続行します。",
    "action_reopen": "ログインページを開き直す",
    "action_pair_sign_in": "コードで接続",
    "pair_code_hint": "パソコンの「データ元 → 中継」で 6 桁のコードを発行し、入力してください。登録は不要です。",
}


def main() -> None:
    src = ZH.read_text(encoding="utf-8")
    order = [name for name, _ in re.findall(r'<string name="([^"]+)">(.*?)</string>', src, re.S)]
    existing = {}
    if JA.exists():
        for name, value in re.findall(r'<string name="([^"]+)">(.*?)</string>', JA.read_text(encoding="utf-8"), re.S):
            existing[name] = value

    merged = dict(existing)
    for key, value in MORE.items():
        merged.setdefault(key, value)

    lines = ['<?xml version="1.0" encoding="utf-8"?>',
             "<!-- 日本語：カタカナを避け、漢字・和語を優先 -->",
             "<resources>"]
    count = 0
    for name in order:
        if name in merged:
            lines.append(f'    <string name="{name}">{merged[name]}</string>')
            count += 1
    lines.append("</resources>")
    JA.parent.mkdir(parents=True, exist_ok=True)
    JA.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"values-ja: {count}/{len(order)} strings")


if __name__ == "__main__":
    main()
