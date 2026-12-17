package online.caaneuro.app;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.os.Build;
import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Modo Paciente: fixa o CAA Neuro na tela (lock task / "fixar app").
 * Com o app fixado, Início, Recentes e a barra de notificações ficam
 * bloqueados. Só o próprio app libera (depois do PIN do responsável).
 */
@CapacitorPlugin(name = "KioskMode")
public class KioskModePlugin extends Plugin {

    private boolean isPinned() {
        Activity activity = getActivity();
        if (activity == null) return false;
        ActivityManager am = (ActivityManager) activity.getSystemService(Context.ACTIVITY_SERVICE);
        if (am == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return am.getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;
        }
        return am.isInLockTaskMode();
    }

    @PluginMethod
    public void start(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Sem tela ativa");
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                if (!isPinned()) activity.startLockTask();
                JSObject ret = new JSObject();
                ret.put("pinned", true);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Não foi possível fixar o app: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                if (isPinned()) activity.stopLockTask();
            } catch (Exception ignored) {
            }
            JSObject ret = new JSObject();
            ret.put("pinned", false);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("pinned", isPinned());
        call.resolve(ret);
    }
}
