// BXYZ:..:eliot@bosmanxyz.xyz:..:.www.bosmanxyz.xyz
import { startaSkarm } from './karna/skarm.js';
import { startaTema } from './karna/tema.js';
import { registrera, startaRegister } from './karna/register.js';
import { startaAtgarder } from './karna/atgarder.js';
import samling from './komponenter/samling.js';
import bildspel from './komponenter/bildspel.js';
import lupp from './komponenter/lupp.js';
import navigator from './komponenter/navigator.js';
import markor from './komponenter/markor.js';

registrera([samling, bildspel, lupp, navigator, markor]);

startaTema();
startaSkarm();
startaRegister();
startaAtgarder();
