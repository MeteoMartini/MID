"""One definition of the immutable files that belong to a synoptic index."""
import re
# The builder and the publication check share this list: a file that is built is a file that may be published.
# Both models carry precipitation, gust and temperature on one grid: the winter and
# summer composites need the pair from one run, which two WMS images cannot prove.
# DWD publishes no snowfall limit for ICON Global.
SURFACE={'icon-eu':('gust','precipitation','temperature','wind','snowdepth','snowlimit'),'icon':('gust','precipitation','temperature','snowdepth'),'icon-d2':('snowdepth','snowlimit')}
FILENAME_RE=re.compile(r'^(icon-d2|icon-eu|icon|gfs|ifs)-((cw|fa|fi|'+'|'.join(sorted({kind for kinds in SURFACE.values() for kind in kinds}))+r')-)?\d{3}\.bin$')
FLIGHT_KEYS=('flightFrames','flightIcingFrames')
def frame_references(product):
    """(expected file prefix, frame) of every published field of one model."""
    yield from (('',frame) for frame in product.get('frames',[]))
    yield from (('cw-',frame) for frame in product.get('cloudWeatherFrames',[]))
    yield from (('fa-',frame) for frame in product.get('flightFrames',[]))
    yield from (('fi-',frame) for frame in product.get('flightIcingFrames',[]))
    yield from ((kind+'-',frame) for kind,field in product.get('surface',{}).items() for frame in field['frames'])
def all_frames(product):return [frame for _,frame in frame_references(product)]
