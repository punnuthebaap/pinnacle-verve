"use client";

import Image from "next/image";
import { useState, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { ConfirmDialog, Field, Panel, SmallButton } from "../ui";

type Product = Schemas["AdminProduct"];
type Img = Schemas["AdminImage"];

// Mirror the API limits (catalogadmin.MaxImageBytes / MaxImagesPerItem) for early feedback; the API enforces them.
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES = 12;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Keeps unsaved order/alt edits while taking added and removed images from the server's list. */
function merge(local: Img[], server: Img[]): Img[] {
  const ids = new Set(server.map((i) => i.id));
  const kept = local.filter((i) => ids.has(i.id));
  const known = new Set(kept.map((i) => i.id));
  return [...kept, ...server.filter((i) => !known.has(i.id))];
}

export function ImagesEditor({ product, onSaved }: { product: Product; onSaved: (p: Product, t: string) => void }) {
  const [saved, setSaved] = useState<Img[]>(product.images);
  const [images, setImages] = useState<Img[]>(product.images);
  const [uploadAlt, setUploadAlt] = useState(product.name);
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Img | null>(null);
  const dirty = images.some((img, i) => img.id !== saved[i]?.id || img.alt !== saved[i]?.alt);
  const busy = progress !== null;

  function fromServer(p: Product, text: string) {
    setSaved(p.images);
    setImages((local) => merge(local, p.images));
    onSaved(p, text);
  }

  async function upload(files: File[]) {
    setProblem(null);
    if (files.length === 0) return;
    const room = MAX_IMAGES - images.length;
    const unsupported = files.find((f) => f.type && !TYPES.includes(f.type));
    const tooBig = files.find((f) => f.size > MAX_BYTES);
    if (files.length > room) return setProblem(`A product can have at most ${MAX_IMAGES} images; you can add ${room} more.`);
    if (unsupported) return setProblem(`${unsupported.name} isn’t a JPEG, PNG or WebP image.`);
    if (tooBig) return setProblem(`${tooBig.name} is larger than 10 MB.`);
    if (uploadAlt.trim().length < 2) return setProblem("Describe the image in “Alt text for new images” first.");

    let done = 0;
    for (const file of files) {
      setProgress(`Uploading ${done + 1} of ${files.length}…`);
      const { data, error } = await api.POST("/admin/products/{id}/images", {
        params: { path: { id: product.id }, query: { alt: uploadAlt.trim() } },
        // The API takes the raw file as the body.
        body: file as unknown as string,
        bodySerializer: (b) => b,
        headers: { "Content-Type": "application/octet-stream" },
      });
      if (error || !data) {
        setProgress(null);
        return setProblem(`${file.name}: ${problemMessage(error)}`);
      }
      done++;
      fromServer(data, done === 1 ? "Image uploaded." : `${done} images uploaded.`);
    }
    setProgress(null);
  }

  async function saveOrder() {
    setProblem(null);
    setProgress("Saving…");
    const { data, error } = await api.PUT("/admin/products/{id}/images", {
      params: { path: { id: product.id } },
      body: { images: images.map((i) => ({ id: i.id, alt: i.alt.trim() })) },
    });
    setProgress(null);
    if (error || !data) return setProblem(problemMessage(error));
    setSaved(data.images);
    setImages(data.images);
    onSaved(data, "Image order and alt text saved.");
  }

  async function remove(img: Img) {
    setDeleting(null);
    setProblem(null);
    setProgress("Deleting…");
    const { data, error } = await api.DELETE("/admin/products/{id}/images/{imageId}", { params: { path: { id: product.id, imageId: img.id } } });
    setProgress(null);
    if (error || !data) return setProblem(problemMessage(error));
    fromServer(data, "Image deleted.");
  }

  const move = (from: number, to: number) =>
    setImages((list) => {
      const next = [...list];
      const [img] = next.splice(from, 1);
      next.splice(to, 0, img);
      return next;
    });

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    if (!busy) void upload([...e.dataTransfer.files]);
  };

  return (
    <Panel
      title="Images"
      description={`JPEG, PNG or WebP, up to 10 MB each, at most ${MAX_IMAGES}. The first image is shown on listings; the product page frames images in portrait (4:5).`}
    >
      {images.length === 0 ? (
        <p className="text-muted text-sm">No images yet. Shoppers see a placeholder until you add one.</p>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="bg-canvas rounded-card flex gap-3 p-3">
              <div className="rounded-card bg-sand relative size-24 shrink-0 overflow-hidden">
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="label-caps text-muted">{i === 0 ? "Main image" : `Image ${i + 1}`}</p>
                <Field
                  label={`Alt text for image ${i + 1}`}
                  required
                  minLength={2}
                  maxLength={200}
                  value={img.alt}
                  onChange={(e) => setImages((list) => list.map((x) => (x.id === img.id ? { ...x, alt: e.target.value } : x)))}
                />
                <div className="flex flex-wrap gap-2">
                  <SmallButton disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move image ${i + 1} earlier`}>
                    ←
                  </SmallButton>
                  <SmallButton disabled={i === images.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move image ${i + 1} later`}>
                    →
                  </SmallButton>
                  {i > 0 && <SmallButton onClick={() => move(i, 0)}>Make main</SmallButton>}
                  <SmallButton disabled={busy} onClick={() => setDeleting(img)} className="text-danger">
                    Delete<span className="sr-only"> image {i + 1}</span>
                  </SmallButton>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {problem && (
        <p role="alert" className="bg-danger/10 text-danger p-3 text-sm">
          {problem}
        </p>
      )}

      {dirty && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={saveOrder} disabled={busy}>
            Save order & alt text
          </Button>
          <SmallButton onClick={() => setImages(saved)} disabled={busy}>
            Discard changes
          </SmallButton>
        </div>
      )}

      <div onDragOver={(e) => e.preventDefault()} onDrop={onDrop} className="border-line-strong grid gap-3 border border-dashed p-4 sm:grid-cols-2">
        <Field
          label="Alt text for new images"
          value={uploadAlt}
          maxLength={200}
          onChange={(e) => setUploadAlt(e.target.value)}
          hint="Describe what the photo shows; you can edit each image’s text afterwards"
        />
        <label className="flex flex-col gap-1">
          <span className="label-caps text-muted">Add images</span>
          <input
            type="file"
            multiple
            accept={TYPES.join(",")}
            disabled={busy || images.length >= MAX_IMAGES}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              void upload(files);
            }}
            className="text-body file:bg-ink file:text-canvas file:label-caps min-h-[2.5rem] text-sm file:mr-3 file:min-h-[2.5rem] file:border-0 file:px-4 disabled:opacity-50"
          />
          <span className="text-2xs text-muted" aria-live="polite">
            {progress ?? "Or drop files here"}
          </span>
        </label>
      </div>

      {deleting && (
        <ConfirmDialog
          title="Delete this image?"
          body={
            <>
              “{deleting.alt}” is removed from the product and its file is deleted. This can’t be undone.
              {images.length === 1 && " The product will show a placeholder until you add another image."}
            </>
          }
          confirmLabel="Delete image"
          onConfirm={() => void remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </Panel>
  );
}
