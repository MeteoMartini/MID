"""Rain/snow mixture next to a DWD weather code.

ICON's own weather code (WW) knows rain and snow but never uses the WMO codes for a
mixture (68, 69, 83, 84). The transition therefore looks like a hard border. DWD's
accumulations of the same run do contain it, so only its cells are listed here. The
original code array of the published field is never changed.
"""
import gzip,hashlib,json
import numpy as np

# Rain, drizzle, snow and their showers. Freezing rain, hail and thunderstorm keep their own code.
CODES=(51,53,55,61,63,65,71,73,75,77,80,81,82,85,86)
PURE=.1 # a second phase below 10 % of the amount does not make a mixture
WET=.05 # mm/h, the first amount that is not rounded to zero

COLD=-2. # °C at 2 m. Liquid water in colder air is supercooled, not sleet.
WARM=3. # °C at 2 m. DWD's snow/rain mixtures without graupel end here (24 Dec 2026: 99 % at or below 3.5 °C).

def sleet_cells(weather,rain,snow,graupel,temperature,hours):
    """Flat cell numbers; amounts are the sums of the interval that ends at the valid time.

    The kilometre-scale models book rimed snow as graupel: in ICON-D2-RUC it is 99 % of the
    frozen amount where DWD's own code says snow. It counts as snow here, except where graupel
    prevails in mild air. That is a graupel shower, and its code stays as it is. So does the
    code of a cell without a temperature.
    """
    rain,snow,graupel,temperature=(np.asarray(v,dtype=float) for v in (rain,snow,graupel,temperature))
    known=np.isfinite(rain)&np.isfinite(snow)&np.isfinite(graupel)&(np.minimum(np.minimum(rain,snow),graupel)>=-.1)
    rain,snow,graupel=(np.where(known,np.maximum(v,0),0) for v in (rain,snow,graupel))
    frozen=snow+graupel;total=rain+frozen;share=np.divide(frozen,total,out=np.zeros_like(total),where=total>0)
    snowy=(temperature>=COLD)&((graupel<=snow)|(temperature<=WARM))
    return np.flatnonzero(known&snowy&(total>=WET*hours)&(share>=PURE)&(share<=1-PURE)&np.isin(weather,CODES)).tolist()

def add_to_frame(output,ref,cells):
    """Add the cells to an already checksummed cloud/weather file and renew its reference."""
    path=output/ref['file'];data=path.read_bytes()
    if hashlib.sha256(data).hexdigest()!=ref['sha256']:raise ValueError('stored field digest')
    payload={**json.loads(gzip.decompress(data)),'sleet':cells}
    raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
    if len(raw)>12_000_000:raise ValueError('cloud/weather decoded size')
    data=gzip.compress(raw,mtime=0);path.write_bytes(data)
    ref.update(bytes=len(data),decodedBytes=len(raw),sha256=hashlib.sha256(data).hexdigest(),sleet=len(cells))
