"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CATEGORIES,
  CITIES,
  REQUEST_LIMITS,
  createRequestSchema,
  type CreateRequestInput,
  type CreateRequest,
  type RequestItem,
} from "@rfq/shared";
import { CheckCircle2, FilePlus2, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "../../../components/ui/field";
import { ApiClientError, errorMessage } from "../../../lib/api-client";
import { useCreateRequest } from "../use-request-queries";

const DEFAULT_VALUES = { title: "", budget: "", description: "" };
const FORM_FIELDS = [
  "title",
  "category",
  "budget",
  "city",
  "description",
] as const;
type FormField = (typeof FORM_FIELDS)[number];
const isFormField = (field: string): field is FormField =>
  FORM_FIELDS.some((name) => name === field);
const errorId = (id: string, error: unknown) =>
  error ? `${id}-error` : undefined;

export function RequestForm({
  onCreated,
}: {
  onCreated: (row: RequestItem) => void;
}) {
  const mutation = useCreateRequest();
  const [createdTitle, setCreatedTitle] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateRequestInput, unknown, CreateRequest>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: DEFAULT_VALUES,
  });

  async function submit(input: CreateRequest) {
    if (mutation.isPending) return;
    setCreatedTitle("");
    clearErrors("root");
    try {
      const created = await mutation.mutateAsync(input);
      // Reset the native select placeholders as well as React Hook Form state.
      reset();
      setCreatedTitle(created.title);
      onCreated(created);
    } catch (error) {
      if (error instanceof ApiClientError) {
        for (const field of error.fieldErrors) {
          if (isFormField(field.field))
            setError(field.field, { type: "server", message: field.message });
        }
      }
      setError("root", { message: errorMessage(error) });
    }
  }
  const pending = isSubmitting || mutation.isPending;
  return (
    <section
      className="panel request-form-panel"
      id="create-request"
      aria-labelledby="create-title"
    >
      <div className="section-intro">
        <span className="section-icon">
          <FilePlus2 size={27} strokeWidth={1.9} />
        </span>
        <div>
          <h2 id="create-title">Request a Quote</h2>
          <p>Tell us what service you need.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit(submit)} noValidate className="request-form">
        <Field
          id="request-title"
          label="Title"
          required
          error={errors.title?.message}
        >
          <input
            id="request-title"
            {...register("title")}
            className="control"
            placeholder="e.g. Office interior design"
            maxLength={REQUEST_LIMITS.titleMax}
            required
            aria-invalid={!!errors.title}
            aria-describedby={errorId("request-title", errors.title)}
          />
        </Field>
        <Field
          id="request-category"
          label="Category"
          required
          error={errors.category?.message}
        >
          <select
            id="request-category"
            {...register("category")}
            className="control"
            defaultValue=""
            required
            aria-invalid={!!errors.category}
            aria-describedby={errorId("request-category", errors.category)}
          >
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id="request-budget"
          label="Budget (AED)"
          required
          error={errors.budget?.message}
        >
          <div className="currency-control">
            <span>AED</span>
            <input
              id="request-budget"
              {...register("budget")}
              className="control"
              inputMode="decimal"
              placeholder="5000.00"
              required
              aria-invalid={!!errors.budget}
              aria-describedby={errorId("request-budget", errors.budget)}
            />
          </div>
        </Field>
        <Field
          id="request-city"
          label="City"
          required
          error={errors.city?.message}
        >
          <select
            id="request-city"
            {...register("city")}
            defaultValue=""
            className="control"
            required
            aria-invalid={!!errors.city}
            aria-describedby={errorId("request-city", errors.city)}
          >
            <option value="" disabled>
              Select a city
            </option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </Field>
        <details className="description-details">
          <summary>
            Additional details <span>Optional</span>
          </summary>
          <Field
            id="request-description"
            label="Description"
            error={errors.description?.message}
          >
            <textarea
              id="request-description"
              {...register("description")}
              className="control"
              placeholder="Describe your requirements"
              maxLength={REQUEST_LIMITS.descriptionMax}
              rows={3}
              aria-invalid={!!errors.description}
              aria-describedby={errorId(
                "request-description",
                errors.description,
              )}
            />
          </Field>
        </details>
        {errors.root && (
          <p className="form-alert error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button
          type="submit"
          className="primary-button post-button"
          disabled={pending}
        >
          {pending ? (
            <LoaderCircle size={19} className="spinner" />
          ) : (
            <Send size={19} />
          )}
          {pending ? "Posting request…" : "Post Request"}
        </button>
        {createdTitle && (
          <div className="form-alert success" role="status">
            <CheckCircle2 size={19} />
            <div>
              <strong>Request published</strong>
              <p>{createdTitle} is now available in the marketplace.</p>
              <a href="#browse-requests">View requests</a>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
