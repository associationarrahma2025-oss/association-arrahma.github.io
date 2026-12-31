package fr.arrahma.application;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.Set;

public final class MainActivity extends Activity {
    private static final String BASE = "https://associationarrahma2025-oss.github.io/association-arrahma.github.io/";
    private static final String HOME = BASE + "application.html";
    private static final int GREEN = Color.rgb(23,77,58), PALE=Color.rgb(234,242,231), WHITE=Color.WHITE, PAPER=Color.rgb(247,249,244), INK=Color.rgb(34,53,43);
    private WebView web;
    private LinearLayout root, bottom;
    private ProgressBar progress;
    private TextView[] tabs;
    private SharedPreferences prefs;
    private String lastUrl=HOME;
    private boolean failed=false;
    private final String[] pages = { HOME, BASE+"actualites.html", BASE+"actions.html", BASE+"inscriptions.html" };
    private final String[] labels={"Accueil","Actualités","Actions","Participer"};

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs=getSharedPreferences("arrahma", MODE_PRIVATE);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(PAPER);
        setContentView(root);
        // Keep native controls out of the system bars on edge-to-edge Android devices.
        root.setOnApplyWindowInsetsListener((v,insets)->{
            if(android.os.Build.VERSION.SDK_INT>=30){
                android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                android.graphics.Insets ime=insets.getInsets(WindowInsets.Type.ime());
                v.setPadding(b.left,b.top,b.right,Math.max(b.bottom,ime.bottom));
            } else v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets;
        });
        if(android.os.Build.VERSION.SDK_INT>=30) getWindow().setDecorFitsSystemWindows(false);
        root.requestApplyInsets();
        LinearLayout header=new LinearLayout(this); header.setGravity(Gravity.CENTER_VERTICAL); header.setPadding(dp(16),dp(10),dp(10),dp(10)); header.setBackgroundColor(WHITE);
        ImageView logo=new ImageView(this); logo.setImageResource(R.drawable.logo_arrahma); logo.setScaleType(ImageView.ScaleType.FIT_CENTER); header.addView(logo,new LinearLayout.LayoutParams(dp(42),dp(42)));
        LinearLayout title=new LinearLayout(this); title.setOrientation(LinearLayout.VERTICAL); title.setPadding(dp(10),0,0,0);
        TextView name=text("ARRAHMA",21,GREEN,true); TextView sub=text("Faire lien. Faire ensemble.",11,INK,false); title.addView(name);title.addView(sub);header.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        TextView refresh=button("↻",24,PALE,GREEN,"Actualiser les contenus"); refresh.setOnClickListener(v->reload()); header.addView(refresh,new LinearLayout.LayoutParams(dp(44),dp(44)));
        TextView more=button("⋯",24,WHITE,GREEN,"Autres services"); more.setOnClickListener(v->menu()); header.addView(more,new LinearLayout.LayoutParams(dp(44),dp(44)));
        root.addView(header,new LinearLayout.LayoutParams(-1,-2));
        progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);progress.setMax(100);root.addView(progress,new LinearLayout.LayoutParams(-1,dp(3)));
        web=new WebView(this); WebView.setWebContentsDebuggingEnabled(false); web.setBackgroundColor(PAPER); root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        WebSettings w=web.getSettings(); w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);w.setAllowFileAccess(false);w.setAllowContentAccess(false);w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); w.setSupportMultipleWindows(false);w.setCacheMode(WebSettings.LOAD_DEFAULT);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebChromeClient(new WebChromeClient(){@Override public void onProgressChanged(WebView view,int value){progress.setProgress(value);progress.setVisibility(value>=100?View.INVISIBLE:View.VISIBLE);}});
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){ return handle(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return handle(Uri.parse(url));}
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){if(trusted(Uri.parse(url))){lastUrl=url;failed=false;select(url);}}
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())offline();}
            @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e){if(r.isForMainFrame())offline();}
        });
        bottom=new LinearLayout(this);bottom.setPadding(dp(4),dp(6),dp(4),dp(6));bottom.setGravity(Gravity.CENTER);bottom.setBackgroundColor(WHITE);
        tabs=new TextView[4]; String[] icons={"⌂","◉","▤","♡"};
        for(int i=0;i<4;i++){final int index=i;TextView b=button(icons[i]+"\n"+labels[i],13,WHITE,GREEN,labels[i]);b.setMaxLines(2);b.setOnClickListener(v->navigate(pages[index]));tabs[i]=b;bottom.addView(b,new LinearLayout.LayoutParams(0,dp(60),1));}
        root.addView(bottom,new LinearLayout.LayoutParams(-1,-2));
        navigate(HOME);
    }
    private int dp(float p){return Math.round(p*getResources().getDisplayMetrics().density);}
    private TextView text(String s,int size,int color,boolean bold){TextView v=new TextView(this);v.setText(s);v.setTextSize(size);v.setTextColor(color);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;}
    private GradientDrawable bg(int color){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(14));return d;}
    private TextView button(String s,int size,int bg,int ink,String label){TextView v=text(s,size,ink,true);v.setGravity(Gravity.CENTER);v.setContentDescription(label);v.setBackground(bg(bg));v.setClickable(true);v.setFocusable(true);return v;}
    private boolean trusted(Uri u){return "https".equals(u.getScheme())&&"associationarrahma2025-oss.github.io".equals(u.getHost())&&u.getPort()==-1&&u.getPath()!=null&&u.getPath().startsWith("/association-arrahma.github.io/");}
    private boolean handle(Uri uri){if(trusted(uri)){String path=uri.getPath().toLowerCase(java.util.Locale.ROOT);if(path.endsWith("/telecharger-application.html")){shareWeb();return true;}if(path.endsWith(".apk")){Toast.makeText(this,"Les mises à jour de la version Google Play passent par Google Play.",Toast.LENGTH_LONG).show();return true;}if(!path.endsWith(".pdf"))return false;} String scheme=uri.getScheme();if("https".equals(scheme)||"mailto".equals(scheme)||"tel".equals(scheme)){launch(uri);}else Toast.makeText(this,"Lien non pris en charge.",Toast.LENGTH_SHORT).show();return true;}
    private void launch(Uri u){try{startActivity(new Intent("tel".equals(u.getScheme())?Intent.ACTION_DIAL:Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(this,"Aucune application disponible.",Toast.LENGTH_SHORT).show();}}
    private void navigate(String url){if(!trusted(Uri.parse(url)))return;failed=false;lastUrl=url;select(url);web.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);web.loadUrl(url);}
    private void select(String url){if(tabs==null)return;int n=url.contains("actualites.html")?1:url.contains("actions.html")||url.contains("action-fa")?2:url.contains("inscriptions.html")?3:0;for(int i=0;i<tabs.length;i++)tabs[i].setBackground(bg(i==n?PALE:WHITE));}
    private void reload(){navigate(lastUrl);}
    private void offline(){if(failed)return;failed=true;progress.setVisibility(View.INVISIBLE);web.stopLoading();web.loadDataWithBaseURL(null,"<!doctype html><html lang='fr'><meta name='viewport' content='width=device-width,initial-scale=1'><style>body{background:#f7f9f4;color:#174d3a;padding:24px;font:18px sans-serif}h1{font-size:30px}p{line-height:1.55}</style><h1>Restons en lien.</h1><p>Le site n’est pas accessible pour le moment. Vérifiez votre connexion, puis appuyez sur ↻ en haut de l’application.</p><p>Vous pouvez toujours retrouver les coordonnées dans le menu ⋯.</p></html>","text/html","UTF-8",null);}
    private void menu(){String[] items={"Mes fiches enregistrées","Enregistrer la page actuelle","Partager la page","Documents de l’association","Soutenir ARRAHMA","Contacter ARRAHMA","Site internet complet","Confidentialité"};new AlertDialog.Builder(this).setTitle("ARRAHMA").setItems(items,(d,i)->{switch(i){case 0:saved();break;case 1:save();break;case 2:share();break;case 3:navigate(BASE+"documents.html");break;case 4:navigate(BASE+"don.html");break;case 5:contact();break;case 6:launch(Uri.parse(BASE));break;case 7:navigate(BASE+"mentions.html#application-android");break;}}).show();}
    private void save(){if(failed){Toast.makeText(this,"Page indisponible.",Toast.LENGTH_SHORT).show();return;}Set<String> urls=new LinkedHashSet<>(prefs.getStringSet("saved",new LinkedHashSet<>()));urls.add(lastUrl);prefs.edit().putStringSet("saved",urls).apply();Toast.makeText(this,"Page enregistrée sur ce téléphone.",Toast.LENGTH_SHORT).show();}
    private void saved(){ArrayList<String> urls=new ArrayList<>(prefs.getStringSet("saved",new LinkedHashSet<>()));if(urls.isEmpty()){new AlertDialog.Builder(this).setTitle("Mes fiches").setMessage("Enregistrez une fiche depuis le menu ⋯ pour la retrouver ici.").setPositiveButton("OK",null).show();return;}String[] titles=new String[urls.size()];for(int i=0;i<urls.size();i++){String path=Uri.parse(urls.get(i)).getLastPathSegment();titles[i]=path==null?"Accueil":path.replace(".html","").replace("action-fa","Fiche FA").replace('-',' ');}new AlertDialog.Builder(this).setTitle("Mes fiches enregistrées").setItems(titles,(d,i)->navigate(urls.get(i))).setNeutralButton("Effacer la liste",(d,i)->prefs.edit().remove("saved").apply()).setNegativeButton("Fermer",null).show();}
    private void shareWeb(){Intent i=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,"Découvrez ARRAHMA – "+HOME);startActivity(Intent.createChooser(i,"Partager ARRAHMA"));}
    private void share(){Intent i=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,"ARRAHMA – "+lastUrl);startActivity(Intent.createChooser(i,"Partager ARRAHMA"));}
    private void contact(){new AlertDialog.Builder(this).setTitle("Contact ARRAHMA").setMessage("Bédarieux · Ouvert à toutes et à tous\n\n07 58 00 94 60\nassociationarrahma2025@gmail.com").setPositiveButton("Appeler",(d,i)->launch(Uri.parse("tel:+33758009460"))).setNeutralButton("E-mail",(d,i)->launch(Uri.parse("mailto:associationarrahma2025@gmail.com"))).setNegativeButton("Fermer",null).show();}
    @Override public void onBackPressed(){if(web.canGoBack()&&!failed)web.goBack();else if(!HOME.equals(lastUrl))navigate(HOME);else super.onBackPressed();}
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
