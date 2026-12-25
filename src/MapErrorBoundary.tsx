import {Component,type ReactNode} from 'react';

/** Ein Kartenfehler bleibt im Kartenbereich; der App-weite StartupGuard greift nur noch außerhalb. */
export class MapErrorBoundary extends Component<{children:ReactNode},{failed:boolean;retried:boolean}>{
 state={failed:false,retried:false};
 static getDerivedStateFromError(){return{failed:true}}
 /** Erst die Karte neu aufbauen. Scheitert auch das, etwa weil ein Baustein nicht geladen wurde, hilft nur Neuladen. */
 retry=()=>{if(this.state.retried)location.reload();else this.setState({failed:false,retried:true})};
 render(){return this.state.failed?<div className="error" role="alert"><strong>Karte vorübergehend nicht verfügbar</strong><p>Die übrigen Wetteransichten funktionieren weiter.</p><button type="button" className="secondary" onClick={this.retry}>{this.state.retried?'MID neu laden':'Karte erneut laden'}</button></div>:this.props.children}
}
