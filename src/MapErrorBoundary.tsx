import {Component,type ReactNode} from 'react';
import {isExtremeChunkLoadError} from './extremeWeatherOutlook';
import {reloadIntoCurrentRelease} from './v078';

type State={failed:boolean;retried:boolean;missingResource:boolean;reloading:boolean};

/** Ein Kartenfehler bleibt im Kartenbereich; der App-weite StartupGuard greift nur noch außerhalb. */
export class MapErrorBoundary extends Component<{children:ReactNode},State>{
 state:State={failed:false,retried:false,missingResource:false,reloading:false};
 static getDerivedStateFromError(error:unknown){return{failed:true,missingResource:isExtremeChunkLoadError(error),reloading:false}}
 /** Erst die Karte neu aufbauen. Fehlt eine Datei, merkt sich React den Fehlversuch: dann hilft nur Neuladen. */
 retry=()=>{if(this.state.retried||this.state.missingResource){this.setState({reloading:true});void reloadIntoCurrentRelease()}else this.setState({failed:false,retried:true})};
 render(){
  const{failed,retried,missingResource,reloading}=this.state;if(!failed)return this.props.children;
  return <div className="error" role="alert"><strong>{missingResource?'Karte konnte nicht geladen werden':'Karte vorübergehend nicht verfügbar'}</strong><p>{missingResource?'Meist ist gerade eine neue MID-Version erschienen. Favoriten und Einstellungen bleiben erhalten.':'Die übrigen Wetteransichten funktionieren weiter.'}</p><button type="button" className="secondary" disabled={reloading} onClick={this.retry}>{reloading?'MID wird aktualisiert …':missingResource?'Aktualisieren und neu laden':retried?'MID neu laden':'Karte erneut laden'}</button></div>
 }
}
