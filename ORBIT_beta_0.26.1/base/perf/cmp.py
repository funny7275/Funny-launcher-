import json,sys
A=json.load(open(sys.argv[1])); B=json.load(open(sys.argv[2]))
def v(x): return x['avg'] if isinstance(x,dict) and 'avg' in x else x
def mx(x): return x['max'] if isinstance(x,dict) and 'max' in x else ''
rows=[]
for k in ['boot_x1','boot_x4']:
    for ph in ['first','second']:
        for m in ['fcp','dcl','tti','clock','longest','cpu5s']:
            rows.append((f'{k}.{ph}.{m}',v(A[k][ph][m]),v(B[k][ph][m]),mx(A[k][ph][m]),mx(B[k][ph][m])))
for k in ['idle_plain','idle_full']:
    for m in ['rafPerSec','intervalFiresPerMin','scriptMsPerSec','cpuMsPerSec','styleRecalcsPerMin','domMutPerMin','layoutsPerMin','heapDeltaMB','longtasks']:
        rows.append((f'{k}.{m}',v(A[k][m]),v(B[k][m]),mx(A[k][m]),mx(B[k][m])))
    rows.append((f'{k}.rafBy',A[k]['rafBy'],B[k]['rafBy'],'',''))
    rows.append((f'{k}.intervals',len(A[k]['intervals']),len(B[k]['intervals']),'',B[k].get('hbTasks','')))
for op in A['ops']:
    for m in ['respMs','drops','maxFrame','ltMs']:
        if A['ops'][op].get(m): rows.append((f'op.{op}.{m}',v(A['ops'][op][m]),v(B['ops'][op].get(m)),mx(A['ops'][op][m]),mx(B['ops'][op].get(m))))
for m in ['fcp','load','cpu5s']: rows.append((f'studio.{m}',v(A['studio'][m]),v(B['studio'][m]),mx(A['studio'][m]),mx(B['studio'][m])))
rows.append(('churn.heap',[c['heapMB'] for c in A['churn']],[c['heapMB'] for c in B['churn']],'',''))
for r in rows: print(' | '.join(str(x) for x in r))
