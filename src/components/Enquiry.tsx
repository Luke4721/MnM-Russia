'use client';
// Pop-up enquiry form. Any button can open it by dispatching the 'open-enquiry' event.
import { useEffect, useRef } from 'react';
import { RequestForm } from './RequestForm';
import { T } from './Lang';

export const openEnquiry = () => dispatchEvent(new Event('open-enquiry'));

export function Enquiry() {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const open = () => { const d = dlg.current; if (d && !d.open) { d.showModal(); document.documentElement.classList.add('modal-open'); } };
    const closed = () => document.documentElement.classList.remove('modal-open');
    const d = dlg.current;
    addEventListener('open-enquiry', open); d?.addEventListener('close', closed);
    return () => { removeEventListener('open-enquiry', open); d?.removeEventListener('close', closed); closed(); };
  }, []);
  return (
    <dialog ref={dlg} className="enq" aria-labelledby="enq-title" data-lenis-prevent onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
      <div className="enq__box">
        <button type="button" className="enq__x" aria-label="Закрыть" onClick={() => dlg.current?.close()}>×</button>
        <h2 id="enq-title" className="display h-l"><T ru="Оставить заявку" en="Send an enquiry" /></h2>
        <p className="muted"><T ru="Расскажите, когда хотите поехать. Ответим с программой и ценой." en="Tell us when you want to travel. We reply with a programme and a price." /></p>
        <RequestForm id="request-pop" />
      </div>
    </dialog>
  );
}

export function EnquiryButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return <button type="button" className={className} onClick={openEnquiry}>{children}</button>;
}
