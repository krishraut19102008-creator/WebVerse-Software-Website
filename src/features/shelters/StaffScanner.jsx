import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { getPasses, getShelters, setPassStatus } from './shelterStore';

const NEXT = { reserved: 'checked_in', checked_in: 'checked_out' };

export default function StaffScanner() {
  const scannerRef = useRef(null);
  const busyRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [manualId, setManualId] = useState('');
  const [message, setMessage] = useState(null);

  async function handlePassId(rawId) {
    const [passes, shelters] = await Promise.all([getPasses(), getShelters()]);
    const pass = passes.find((p) => p.id === rawId.trim());
    if (!pass) return setMessage({ ok: false, text: 'Pass not found.' });

    const next = NEXT[pass.status];
    if (!next) return setMessage({ ok: false, text: `Pass already ${pass.status}.` });

    await setPassStatus(pass.id, next);
    const shelter = shelters.find((s) => s.id === pass.shelter_id);
    setMessage({
      ok: true,
      text: `${next === 'checked_in' ? 'Checked in' : 'Checked out'}: party of ${pass.party_size} at ${shelter?.name}`,
    });
  }

  // the camera fires repeatedly while a code is in view, so lock for a moment
  async function onScan(text) {
    if (busyRef.current) return;
    busyRef.current = true;
    await handlePassId(text);
    setTimeout(() => (busyRef.current = false), 2500);
  }

  async function start() {
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    try {
      await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 220 }, onScan, () => {});
      setScanning(true);
    } catch (err) {
      setMessage({ ok: false, text: `Camera unavailable: ${err}` });
    }
  }

  async function stop() {
    try { await scannerRef.current?.stop(); } catch { /* not running */ }
    setScanning(false);
  }

  useEffect(() => () => { scannerRef.current?.stop().catch(() => {}); }, []);

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <div id="qr-reader" className="w-full" />
      <button onClick={scanning ? stop : start} className="px-4 py-2 bg-blue-600 text-white rounded">
        {scanning ? 'Stop scanning' : 'Start scanning'}
      </button>

      <form
        onSubmit={(e) => { e.preventDefault(); handlePassId(manualId); setManualId(''); }}
        className="flex gap-2"
      >
        <input className="border p-1 flex-1" placeholder="Or paste a pass ID" value={manualId}
          onChange={(e) => setManualId(e.target.value)} />
        <button className="px-3 py-1 border rounded">Submit</button>
      </form>

      {message && (
        <p className={message.ok ? 'text-green-700' : 'text-red-600'}>{message.text}</p>
      )}
    </div>
  );
}