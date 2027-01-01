"""Independent work items on several processes, with the results of a serial run.

Every item must depend only on its argument and on data that existed before the
call. Forked workers share that data without copying it; results keep their order
and the first error is raised as in a plain loop.
"""
from __future__ import annotations
import multiprocessing,os
from concurrent.futures import ProcessPoolExecutor
from concurrent.futures.process import BrokenProcessPool

_function=None
def _adopt(function):
 global _function
 _function=function
def _run(item):return _function(item)

def map_frames(function,items,workers=None):
 items=list(items);workers=min(workers or os.cpu_count() or 1,len(items))
 if workers<2 or 'fork' not in multiprocessing.get_all_start_methods():return [function(item) for item in items]
 try:
  with ProcessPoolExecutor(workers,mp_context=multiprocessing.get_context('fork'),initializer=_adopt,initargs=(function,)) as pool:
   return list(pool.map(_run,items))
 except BrokenProcessPool:
  # A killed worker (memory) must cost time, never a map.
  print('::notice::parallel workers lost; repeating serially',flush=True);return [function(item) for item in items]
