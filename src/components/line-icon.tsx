import {lineIcon,iconText} from '../line-icons';
export function LineIcon({symbol}:{symbol:string}){return <span className="icon-wrap" dangerouslySetInnerHTML={{__html:lineIcon(symbol)}}/>}
export function AstroText({text}:{text:string}){return <span dangerouslySetInnerHTML={{__html:iconText(text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'))}}/>}
