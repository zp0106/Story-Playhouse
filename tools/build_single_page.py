"""Build one network request for the complete first screen. Sources stay modular."""
import re
from pathlib import Path
root=Path(__file__).resolve().parent.parent
source=(root/'index.source.html').read_text(encoding='utf-8')
def css(m):
    content=(root/m.group(1)).read_text(encoding='utf-8')
    assert '</style' not in content.lower()
    return '<style>\n'+content+'\n</style>'
def js(m):
    name=m.group(1)
    content=(root/name).read_text(encoding='utf-8')
    assert '</script' not in content.lower()
    return '<script>\n/* '+name+' */\n'+content+'\n</script>'
source=re.sub(r'<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">',css,source)
source=re.sub(r'<script src="([^"?]+)(?:\?[^"]*)?"></script>',js,source)
(root/'index.html').write_text(source,encoding='utf-8')
