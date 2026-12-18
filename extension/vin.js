// VIN helpers shared by the background worker and the side panel.
const VIN_RE = /\b[A-HJ-NPR-Z0-9]{17}\b/g;
const VIN_VALUES = { A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,J:1,K:2,L:3,M:4,N:5,P:7,R:9,S:2,T:3,U:4,V:5,W:6,X:7,Y:8,Z:9 };
const VIN_WEIGHTS = [8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];

// North American check digit (position 9). Every US/Canada VIN passes it.
function vinCheckOk(vin) {
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const ch = vin[i];
    const v = /\d/.test(ch) ? +ch : VIN_VALUES[ch];
    if (v === undefined) return false;
    sum += v * VIN_WEIGHTS[i];
  }
  const r = sum % 11;
  return vin[8] === (r === 10 ? 'X' : String(r));
}

// Pull VINs out of free text. Valid check digits first; others only if no valid one.
function extractVins(text) {
  const found = [...new Set(String(text || '').toUpperCase().match(VIN_RE) || [])]
    .filter(v => /[A-Z]/.test(v) && /\d/.test(v));
  const good = found.filter(vinCheckOk);
  return good.length ? good : found;
}
