import { thingiverse } from './js/api/thingverse.js';
// import { cults3d } from "./js/api/cults3d.js";
// import { myminifactory } from "./js/api/myminifactory.js";
import { setTokenFromUrl } from './js/utils/setTokenFromUrl.js';

document.addEventListener('DOMContentLoaded', () => {
	setTokenFromUrl('token-select');
    thingiverse();
    // cults3d()
    // myminifactory()
});
