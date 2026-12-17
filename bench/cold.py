#!/usr/bin/env python3
# Cold benchmark: fresh `node <variant>` per run, interleaved rotation,
# child CPU (user+sys) via RUSAGE_CHILDREN diff, net of null median.
# Usage: cold.py reps set1,set2 name=path [name=path ...]
import os, resource, statistics, subprocess, sys, tempfile, time, shutil

reps = int(sys.argv[1])
sets = sys.argv[2].split(',')
variants = []
for a in sys.argv[3:]:
    name, path = a.split('=', 1)
    variants.append((name, os.path.expanduser(path)))
here = os.path.expanduser('~/workspace/makefun-word-freq-r2/bench')
totals = {n: 0.0 for n, _ in variants}
wall_totals = {n: 0.0 for n, _ in variants}
for s in sets:
    data = open(os.path.join(here, 'data', s + '.in'), 'rb').read()
    expected = open(os.path.join(here, 'data', s + '.out'), 'rb').read()
    tmp = tempfile.mkdtemp(prefix='wfr2-')
    ind, outd = os.path.join(tmp, 'in'), os.path.join(tmp, 'out')
    os.mkdir(ind); os.mkdir(outd)
    open(os.path.join(ind, 'case.in'), 'wb').write(data)
    env = dict(os.environ, MAKEFUN_INPUT_DIR=ind, MAKEFUN_OUTPUT_DIR=outd)
    times = {n: [] for n, _ in variants}
    walls = {n: [] for n, _ in variants}
    for r in range(reps):
        order = variants[r % len(variants):] + variants[:r % len(variants)]
        for name, path in order:
            try: os.remove(os.path.join(outd,'case.out'))
            except OSError: pass
            ru0 = resource.getrusage(resource.RUSAGE_CHILDREN)
            t0 = time.perf_counter()
            res = subprocess.run(['node', path], env=env,
                                 stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            wall = (time.perf_counter() - t0) * 1000
            ru1 = resource.getrusage(resource.RUSAGE_CHILDREN)
            cpu = ((ru1.ru_utime + ru1.ru_stime) - (ru0.ru_utime + ru0.ru_stime)) * 1000
            if res.returncode != 0:
                print(name, s, 'EXIT', res.returncode, res.stderr.decode()[:400]); continue
            times[name].append(cpu); walls[name].append(wall)
            if name != 'null' and os.path.exists(os.path.join(outd, 'case.out')):
                got = open(os.path.join(outd, 'case.out'), 'rb').read()
                if got != expected:
                    print(name, s, 'MISMATCH', got[:200], '!=', expected[:200])
    med = {n: statistics.median(v) for n, v in times.items() if v}
    wmed = {n: statistics.median(v) for n, v in walls.items() if v}
    null_med = med.get('null', 0)
    print(f"\n== {s} {len(data)/1048576:.2f} MiB cold CPU ms median (net of null {null_med:.1f})")
    for name, _ in variants:
        if name in med:
            print(f"{name:16s} cpu {med[name]:7.1f} net {med[name]-null_med:7.1f}  wall {wmed[name]:7.1f}  min {min(times[name]):7.1f}")
            totals[name] += med[name] - null_med
            wall_totals[name] += wmed[name]
    shutil.rmtree(tmp, ignore_errors=True)
print("\n== TOTAL net CPU median sum (ms)")
for n, v in sorted(totals.items(), key=lambda kv: kv[1]):
    print(f"{n:16s} net {v:8.1f}  wall-sum {wall_totals[n]:8.1f}")
