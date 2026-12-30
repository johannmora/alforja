package cl.alforja.app;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Archivo temporal donde la cámara deja la foto de la boleta. Solo lo abre quien recibe permiso de la app. */
public class Foto extends ContentProvider {
  static final Uri URI = Uri.parse("content://cl.alforja.app.foto/boleta.jpg");

  static File archivo(Context c) { return new File(c.getCacheDir(), "boleta.jpg"); }

  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return "image/jpeg"; }
  @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
    if (!URI.equals(u)) throw new FileNotFoundException();
    return ParcelFileDescriptor.open(archivo(getContext()), ParcelFileDescriptor.parseMode(modo));
  }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
    c.addRow(new Object[]{"boleta.jpg", archivo(getContext()).length()});
    return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
