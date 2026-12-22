import { memo, useCallback, useState } from "react";
import { DEPARTMENTS, STATUSES, sanitizeInput, validateArtworkInput } from "../utils/catalog";

const EMPTY_FORM = {
  accessionId: "",
  title: "",
  artist: "",
  department: "",
  gallery: "",
  year: "",
  status: "On Display",
  notes: ""
};

const ArtworkForm = memo(function ArtworkForm({ onSubmitArtwork, isBusy }) {
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const handleFieldChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const validation = validateArtworkInput(formValues);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      const payload = {
        id: `art-${Date.now()}`,
        accessionId: sanitizeInput(formValues.accessionId).toUpperCase(),
        title: sanitizeInput(formValues.title),
        artist: sanitizeInput(formValues.artist),
        year: Number(String(formValues.year).trim()),
        department: sanitizeInput(formValues.department),
        gallery: sanitizeInput(formValues.gallery),
        status: STATUSES.includes(formValues.status) ? formValues.status : "On Display",
        notes: sanitizeInput(formValues.notes)
      };

      await onSubmitArtwork(payload);
      setFormValues(EMPTY_FORM);
      setErrors({});
    },
    [formValues, onSubmitArtwork]
  );

  const errorCount = Object.keys(errors).length;

  return (
    <section className="panel" aria-labelledby="add-artwork-heading">
      <h2 id="add-artwork-heading">Register Catalog Entry</h2>
      <p className="panel-subtitle">
        Sanitized intake form with offline-safe persistence.
      </p>

      {errorCount > 0 && (
        <div className="error-summary" role="alert">
          Please fix {errorCount} highlighted field(s) before submitting.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label htmlFor="artwork-accession">Accession ID</label>
          <input
            id="artwork-accession"
            name="accessionId"
            type="text"
            placeholder="e.g. AM-2026-042"
            value={formValues.accessionId}
            onChange={handleFieldChange}
            aria-invalid={errors.accessionId ? "true" : undefined}
            aria-describedby={errors.accessionId ? "err-accession" : undefined}
            className={errors.accessionId ? "input-invalid" : ""}
          />
          {errors.accessionId && (
            <p id="err-accession" className="field-error">
              {errors.accessionId}
            </p>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="artwork-title">Artwork Title</label>
          <input
            id="artwork-title"
            name="title"
            type="text"
            placeholder="e.g. Limestone Relief"
            value={formValues.title}
            onChange={handleFieldChange}
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "err-title" : undefined}
            className={errors.title ? "input-invalid" : ""}
          />
          {errors.title && (
            <p id="err-title" className="field-error">
              {errors.title}
            </p>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="artwork-artist">Artist Name</label>
          <input
            id="artwork-artist"
            name="artist"
            type="text"
            placeholder="e.g. Elena Rostova"
            value={formValues.artist}
            onChange={handleFieldChange}
            aria-invalid={errors.artist ? "true" : undefined}
            aria-describedby={errors.artist ? "err-artist" : undefined}
            className={errors.artist ? "input-invalid" : ""}
          />
          {errors.artist && (
            <p id="err-artist" className="field-error">
              {errors.artist}
            </p>
          )}
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor="artwork-department">Department</label>
            <select
              id="artwork-department"
              name="department"
              value={formValues.department}
              onChange={handleFieldChange}
              aria-invalid={errors.department ? "true" : undefined}
              aria-describedby={errors.department ? "err-department" : undefined}
              className={errors.department ? "input-invalid" : ""}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && (
              <p id="err-department" className="field-error">
                {errors.department}
              </p>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="artwork-year">Year</label>
            <input
              id="artwork-year"
              name="year"
              type="number"
              placeholder="e.g. 1936"
              value={formValues.year}
              onChange={handleFieldChange}
              aria-invalid={errors.year ? "true" : undefined}
              aria-describedby={errors.year ? "err-year" : undefined}
              className={errors.year ? "input-invalid" : ""}
            />
            {errors.year && (
              <p id="err-year" className="field-error">
                {errors.year}
              </p>
            )}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="artwork-gallery">Gallery Location</label>
          <input
            id="artwork-gallery"
            name="gallery"
            type="text"
            placeholder="e.g. Wing B - Gallery 210"
            value={formValues.gallery}
            onChange={handleFieldChange}
            aria-invalid={errors.gallery ? "true" : undefined}
            aria-describedby={errors.gallery ? "err-gallery" : undefined}
            className={errors.gallery ? "input-invalid" : ""}
          />
          {errors.gallery && (
            <p id="err-gallery" className="field-error">
              {errors.gallery}
            </p>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="artwork-status">Initial Display Status</label>
          <select
            id="artwork-status"
            name="status"
            value={formValues.status}
            onChange={handleFieldChange}
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="artwork-notes">Curator Notes (Optional)</label>
          <input
            id="artwork-notes"
            name="notes"
            type="text"
            placeholder="e.g. Climate case verified"
            value={formValues.notes}
            onChange={handleFieldChange}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={isBusy}>
          Add Artwork
        </button>
      </form>
    </section>
  );
});

export default ArtworkForm;
