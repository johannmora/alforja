"""SQLite para las pruebas del servicio. Recibe por línea una lista de [sql, valores] y la ejecuta en una transacción."""
import sqlite3,sys,json
c=sqlite3.connect(sys.argv[1] if len(sys.argv)>1 else ':memory:',isolation_level=None);c.row_factory=sqlite3.Row
for l in sys.stdin:
    try:
        c.execute('BEGIN');r=[[dict(x) for x in c.execute(q,{str(i+1):v for i,v in enumerate(p)} if p else {}).fetchall()] for q,p in json.loads(l)];c.execute('COMMIT');o={'r':r}
    except Exception as e:
        if c.in_transaction:c.execute('ROLLBACK')
        o={'e':str(e)}
    sys.stdout.write(json.dumps(o)+'\n');sys.stdout.flush()
