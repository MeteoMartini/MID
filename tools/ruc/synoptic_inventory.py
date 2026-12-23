"""One definition of the immutable files that belong to a synoptic index."""
import re
FILENAME_RE=re.compile(r'^(icon-d2|icon-eu|icon|gfs|ifs)-((cw|wind|gust|precipitation)-)?\d{3}\.bin$')
def frame_references(product):
    """(expected file prefix, frame) of every published field of one model."""
    yield from (('',frame) for frame in product.get('frames',[]))
    yield from (('cw-',frame) for frame in product.get('cloudWeatherFrames',[]))
    yield from ((kind+'-',frame) for kind,field in product.get('surface',{}).items() for frame in field['frames'])
def all_frames(product):return [frame for _,frame in frame_references(product)]
