package cn.excalibur.monitor.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import cn.excalibur.monitor.AppViewModel
import cn.excalibur.monitor.ui.components.BannersColumn
import cn.excalibur.monitor.ui.screens.AddDeviceScreen
import cn.excalibur.monitor.ui.screens.DeviceDetailScreen
import cn.excalibur.monitor.ui.screens.RootScreen
import cn.excalibur.monitor.ui.theme.ExcTheme

@Composable
fun ExcaliburApp(vm: AppViewModel) {
    val screen by vm.screen.collectAsStateWithLifecycle()
    val conn by vm.conn.collectAsStateWithLifecycle()
    val alerts by vm.alerts.collectAsStateWithLifecycle()
    val colors = ExcTheme.colors

    BackHandler(enabled = screen !is Screen.Root) { vm.back() }

    Box(Modifier.fillMaxSize().background(colors.bg)) {
        when (val current = screen) {
            is Screen.Root -> RootScreen(vm)
            is Screen.AddDevice -> AddDeviceScreen(vm)
            is Screen.Detail -> DeviceDetailScreen(vm, current.serverId)
        }

        Column(
            Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(top = 50.dp),
        ) {
            BannersColumn(
                conn = conn,
                alerts = alerts,
                onRetry = vm::reconnect,
                onDismissAlert = vm::dismissAlert,
            )
        }
    }
}
