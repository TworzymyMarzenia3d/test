
import { cults3d } from "./js/api/cults3d.js";

import { setTokenFromUrl } from './js/utils/setTokenFromUrl.js';

document.addEventListener('DOMContentLoaded', () => {
	setTokenFromUrl('token-select');

    cults3d()
    
});


