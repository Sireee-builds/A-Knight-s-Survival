"""Rebuild the complete weapon library in dependency order, then check all poses."""
from pathlib import Path
import sys,subprocess,json
root=Path(__file__).resolve().parent.parent
ids=['spear','daggers','hammer','axe','lantern_sabre','thorn_pike','raven_talons','hearthbreaker']
for state in ['walk','attack','roll']:
 for id in ids:
  name=id+'_'+state;source=root/'assets/incoming'/('equipped-'+name+'.png');assert source.exists(),source
  subprocess.run([sys.executable,str(root/'tools/pack_equipped_knight.py'),name,str(source)],check=True,cwd=root)
mp=root/'assets/equipped_knight/manifest.json';m=json.loads(mp.read_text(encoding='utf-8'));assert len(m)==24
for id in ['spear','daggers','hammer','axe']:m[id+'_attack']['reused_generated_source']='assets/incoming/hero_attack_'+id+'.png'
mp.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
print('Packed all 24 complete equipped-knight sheets.')
