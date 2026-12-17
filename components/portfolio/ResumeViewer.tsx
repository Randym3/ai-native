"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const pdfUrl = "/resume/randy-meneses.pdf";
const ResumeContext = createContext<((trigger: HTMLAnchorElement) => void) | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const triggerRef = useRef<HTMLAnchorElement | null>(null);

  function showResume(trigger: HTMLAnchorElement) {
    triggerRef.current = trigger;
    setLoaded(false);
    setOpen(true);
  }

  return (
    <ResumeContext.Provider value={showResume}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="resume-dialog"
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <div className="resume-toolbar">
            <div className="resume-toolbar-title">
              <FileText size={20} aria-hidden="true" />
              <div>
                <DialogTitle className="resume-title"><span className="resume-name">Randy Meneses · </span>Résumé</DialogTitle>
                <DialogDescription className="resume-description">Senior Software Engineer · PDF</DialogDescription>
              </div>
            </div>
            <div className="resume-toolbar-actions">
              <a className="resume-open icon-button" href={pdfUrl} target="_blank" rel="noreferrer" aria-label="Open PDF in a new tab" title="Open PDF in a new tab">
                <ExternalLink size={18} aria-hidden="true" />
              </a>
              <a className="button primary resume-download" href={pdfUrl} download="Randy-Meneses-Resume.pdf">
                <Download size={17} aria-hidden="true" /><span>Download PDF</span>
              </a>
              <DialogClose asChild>
                <button className="icon-button resume-close" aria-label="Close résumé"><X size={21} aria-hidden="true" /></button>
              </DialogClose>
            </div>
          </div>
          <div className="resume-document">
            {!loaded && <div className="resume-loading" role="status">Loading résumé…</div>}
            <img
              className="resume-mobile-preview"
              src="/resume/randy-meneses-preview.png"
              alt="Randy Meneses résumé"
              onLoad={() => setLoaded(true)}
            />
            <iframe
              className="resume-pdf"
              src={`${pdfUrl}#view=Fit&toolbar=0&navpanes=0`}
              title="Randy Meneses résumé PDF"
              onLoad={() => setLoaded(true)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </ResumeContext.Provider>
  );
}

export function ResumeButton({ children, className }: { children: ReactNode; className?: string }) {
  const showResume = useContext(ResumeContext);
  if (!showResume) throw new Error("ResumeButton must be inside ResumeProvider");
  return <a href={pdfUrl} className={`resume-trigger ${className ?? ""}`} aria-haspopup="dialog" onClick={(event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showResume(event.currentTarget);
  }}>{children}</a>;
}
