package com.sx2769.luoxistudy;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends Activity {
    private static final String HOME = "https://i.chaoxing.com/";
    private WebView web;
    private boolean autoOn = true;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON,
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setUserAgentString("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (autoOn) inject(view);
            }
        });
        web.setWebChromeClient(new WebChromeClient());

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);

        web.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(web);

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setBackgroundColor(Color.parseColor("#0B1B2B"));
        bar.setPadding(8, 8, 8, 8);

        bar.addView(btn("返回", new View.OnClickListener() {
            public void onClick(View v) { if (web.canGoBack()) web.goBack(); }
        }));
        bar.addView(btn("主页", new View.OnClickListener() {
            public void onClick(View v) { web.loadUrl(HOME); }
        }));
        bar.addView(btn("刷新", new View.OnClickListener() {
            public void onClick(View v) { web.reload(); }
        }));
        final Button autoBtn = btn("自动：开", null);
        autoBtn.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                autoOn = !autoOn;
                autoBtn.setText(autoOn ? "自动：开" : "自动：关");
                Toast.makeText(MainActivity.this, autoOn ? "自动点击已开" : "自动点击已关", Toast.LENGTH_SHORT).show();
                if (autoOn) {
                    web.evaluateJavascript("window.__luoxiStudyOn && window.__luoxiStudyOn()", null);
                    inject(web);
                } else {
                    web.evaluateJavascript("window.__luoxiStudyOff && window.__luoxiStudyOff()", null);
                }
            }
        });
        bar.addView(autoBtn);
        root.addView(bar, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        setContentView(root);
        if (savedInstanceState == null) web.loadUrl(HOME);
        else web.restoreState(savedInstanceState);
    }

    private Button btn(String text, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextSize(14);
        b.setAllCaps(false);
        b.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        if (l != null) b.setOnClickListener(l);
        return b;
    }

    private void inject(WebView view) {
        try {
            InputStream is = getAssets().open("auto.js");
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
            is.close();
            String js = bo.toString("UTF-8");
            view.evaluateJavascript(js, null);
        } catch (Exception e) {
            // 注入失败不影响页面
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
