import { init, registerRoute } from './router.js';
import { render as renderFileList } from './views/file-list.js';
import { render as renderReader } from './views/reader.js';

registerRoute('/', renderFileList);
registerRoute('/read/:fileId', renderReader);

init(document.getElementById('app'));
