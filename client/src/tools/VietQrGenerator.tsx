import React, { useState } from 'react';
import { CreditCard, Download } from 'lucide-react';

const BANKS = [
  { id: 'MB', name: 'MB Bank (Quân Đội)' },
  { id: 'VCB', name: 'Vietcombank' },
  { id: 'TCB', name: 'Techcombank' },
  { id: 'ACB', name: 'ACB (Á Châu)' },
  { id: 'VPB', name: 'VPBank' },
  { id: 'TPB', name: 'TPBank' },
  { id: 'BIDV', name: 'BIDV' },
  { id: 'ICB', name: 'VietinBank' },
];

export const VietQrGenerator: React.FC = () => {
  const [bankId, setBankId] = useState('TPB');
  const [accountNo, setAccountNo] = useState('32123122004');
  const [accountName, setAccountName] = useState('NGUYEN TAN TAI');
  const [amount, setAmount] = useState('100000');
  const [addInfo, setAddInfo] = useState('Chuyen khoan Kodexi');

  const qrUrl = accountNo.trim()
    ? `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(
        accountNo.trim()
      )}-compact2.png?amount=${encodeURIComponent(amount.trim() || '0')}&addInfo=${encodeURIComponent(
        addInfo.trim()
      )}&accountName=${encodeURIComponent(accountName.trim())}`
    : '';

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-blue-400" />
        <h2 className="text-lg font-semibold">Tạo mã VietQR Chuyển Khoản Nhanh</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Ngân hàng</label>
              <select
                value={bankId}
                onChange={(e) => setBankId(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              >
                {BANKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Số tài khoản</label>
              <input
                type="text"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                placeholder="Nhập số tài khoản..."
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Tên chủ tài khoản</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="NGUYEN VAN A"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Số tiền (VND)</label>
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100000"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-500 mb-1.5">Nội dung chuyển khoản</label>
            <input
              type="text"
              value={addInfo}
              onChange={(e) => setAddInfo(e.target.value)}
              placeholder="Nội dung..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-6 bg-zinc-100/50 dark:bg-zinc-950/50">
          {qrUrl ? (
            <>
              <img
                src={qrUrl}
                alt="VietQR"
                className="max-w-[240px] rounded-lg shadow-sm bg-white p-1"
              />
              <a
                href={qrUrl}
                target="_blank"
                rel="noreferrer"
                download={`vietqr-${bankId}-${accountNo}.png`}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                Mở / Tải mã VietQR
              </a>
            </>
          ) : (
            <p className="text-xs text-zinc-500">Nhập số tài khoản để tạo mã VietQR.</p>
          )}
        </div>
      </div>
    </div>
  );
};
