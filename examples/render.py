from django.template import Context, Engine
from pathlib import Path

root = Path(__file__).parent
template = Engine().from_string((root / 'consumer.html').read_text(encoding='utf-8'))
(root / 'rendered.html').write_text(template.render(Context({'action': 'Guardar'})), encoding='utf-8')
