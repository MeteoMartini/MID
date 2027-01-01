"""One definition of the immutable files that belong to a synoptic index."""
import re
from datetime import datetime,timedelta
PREVIOUS='prev-'
MAX_PREVIOUS_AGE=timedelta(hours=23) # readers refuse a run older than 24 h
# The builder and the publication check share this list: a file that is built is a file that may be published.
# DWD publishes no snowfall limit for ICON Global.
SURFACE={'icon-eu':('gust','wind','snowdepth','snowlimit','rainsum'),'icon':('gust','precipitation','snowdepth','rainsum'),'icon-d2':('snowdepth','snowlimit')}
FILENAME_RE=re.compile(r'^(prev-)?(icon-d2|icon-eu|icon|gfs|ifs)-((cw|ov|fa|fi|ft|'+'|'.join(sorted({kind for kinds in SURFACE.values() for kind in kinds}))+r')-)?\d{3}\.bin$')
# Whole maps that are additions to the core fields, by their key in the index.
ADDITION_KEYS=('overviewFrames','flightFrames','flightIcingFrames','flightTurbulenceFrames')
def frame_references(product):
    """(expected file prefix, frame) of every published field of one model."""
    yield from (('',frame) for frame in product.get('frames',[]))
    yield from (('cw-',frame) for frame in product.get('cloudWeatherFrames',[]))
    yield from (('ov-',frame) for frame in product.get('overviewFrames',[]))
    yield from (('fa-',frame) for frame in product.get('flightFrames',[]))
    yield from (('fi-',frame) for frame in product.get('flightIcingFrames',[]))
    yield from (('ft-',frame) for frame in product.get('flightTurbulenceFrames',[]))
    yield from ((kind+'-',frame) for kind,field in product.get('surface',{}).items() for frame in field['frames'])
def all_frames(product):
    """Every file of one model, including the terms kept from an earlier, longer run."""
    return [frame for part in (product,product.get('previous')) if part for _,frame in frame_references(part)]
def _valid(frame):return datetime.fromisoformat(frame['time'])
def last_term(product):return max((_valid(frame) for _,frame in frame_references(product)),default=None)
def continuation(product,earlier,now):
    """Terms beyond the end of this run, taken from ONE earlier run that reaches further.

    ICON Global ends at +120 h for 06/18 UTC and at +180 h for 00/12 UTC; global models
    also arrive term by term. The runs stay apart: every kept term carries its own run.
    `earlier` lists (product, files by name); returns (previous product, files) or None."""
    end=last_term(product);best=None
    for candidate,files in earlier:
        run=datetime.fromisoformat(candidate['run'])
        if end is None or run>=datetime.fromisoformat(product['run']) or now-run>MAX_PREVIOUS_AGE:continue
        kept={key:candidate[key] for key in ('label','run','resolutionKm','license')};names={}
        def later(frames):
            chosen=[frame for frame in frames if _valid(frame)>end and frame['file'] in files]
            names.update({PREVIOUS+frame['file'].removeprefix(PREVIOUS):files[frame['file']] for frame in chosen})
            return [{**frame,'file':PREVIOUS+frame['file'].removeprefix(PREVIOUS)} for frame in chosen]
        kept['frames']=later(candidate.get('frames',[]))
        for key in ('cloudWeatherFrames','overviewFrames'):
            if frames:=later(candidate.get(key,[])):kept[key]=frames
        surface={kind:{**field,'frames':frames} for kind,field in candidate.get('surface',{}).items() if (frames:=later(field['frames']))}
        if surface:kept['surface']=surface
        if kept['frames'] and (best is None or (last_term(kept),run)>(last_term(best[0]),datetime.fromisoformat(best[0]['run']))):best=(kept,names)
    return best
