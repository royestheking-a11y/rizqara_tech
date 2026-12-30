// Pages rendered to HTML by the Vite build, so visitors and search engines get the real text before any JavaScript runs.
const fs = require('node:fs/promises');
const path = require('node:path');

const PAGES_FILE = '.pages.json'; // express.static never serves dotfiles
const builds = new Map();

// Next to the built index.html: { shell: the page before any content, pages: { "/about": "<div…" } }. Missing outside a build.
const loadPages = file => {
    const source = path.join(path.dirname(file), PAGES_FILE);
    if (!builds.has(source)) builds.set(source, fs.readFile(source, 'utf8').then(JSON.parse).catch(() => null));
    return builds.get(source);
};

// The stored text is English and belongs to one address. A Bangla visitor, or another page served from the same file, sees the logo until the app starts.
const loader = '<div class="rq-brand-loader" style="visibility:visible" role="status"><div class="rq-loader-signature"><div class="rq-loader-art" aria-hidden="true"><img src="/images/brand/rizqara-loader.svg" alt="" width="144" height="161"></div><strong>RizQara Tech</strong></div></div>';
const guard = pathname => `<script>(function(){var l;try{l=localStorage.getItem('rizqara_language')}catch(e){}var r=document.getElementById('root');if((l||navigator.language).slice(0,2).toLowerCase()==='bn'||(location.pathname.replace(/\\/$/,'')||'/')!==${JSON.stringify(pathname)}){r.removeAttribute('data-prerendered');r.style.visibility='hidden';r.insertAdjacentHTML('afterbegin',${JSON.stringify(loader).replace(/</g, '\\x3c')})}})()</script>`;

// The guard comes first inside the root, so text in the wrong language is never seen while the rest of the page arrives.
// Styles of a page that has its own file are linked before its text; without them it shows as bare text at first.
const placePage = (html, pathname, body, extra = '') => {
    const [, links, content] = /^((?:<link [^>]*>)*)([\s\S]*)$/.exec(body);
    return html.replace(
        /<!--app-root-start-->[\s\S]*<!--app-root-end-->/,
        () => `<!--app-root-start-->${links}<div id="root" data-prerendered>${guard(pathname)}${content}</div>${extra}<!--app-root-end-->`,
    );
};

module.exports = { PAGES_FILE, loadPages, placePage };
