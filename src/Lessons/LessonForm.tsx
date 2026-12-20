import React, { useState } from "react";
import {
  Grid,
  IconButton,
  InputLabel,
  FormControl,
  FormControlLabel,
  Switch,
  Box,
} from "@mui/material";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import {
  VocabularyRowStyled,
  InputField,
  ButtonAddVocabulary,
  ButtonCreateLesson,
  ButtonCancelLesson,
} from "@/Lessons/CreateEditLesson.tsx";
import {
  FormInput,
  FormMenuItem,
  FormSelect,
} from "@/components/Form/Form.tsx";
import LessonFooter from "@/Lessons/LessonFooter.tsx";
import { NewLesson } from "@/interface";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { showNotification } from "@/redux/notification/notificationSlice.ts";
import { useDeleteFlashcardMutation } from "@/redux/lessons/lessonsApiSlice";
import { useGetSectionsQuery } from "@/redux/sections/sectionsApiSlice";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { FORM_PLACEHOLDERS } from "@/constants/placeholders";
import { LESSON_LANGUAGES } from "@/constants/languages";
interface LessonFormProps {
  initialValues: NewLesson;
  onSubmit: (data: NewLesson) => void | Promise<void>;
  onCancel: () => void;
}

const LessonForm: React.FC<LessonFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
}) => {
  const [deleteFlashcard] = useDeleteFlashcardMutation();
  const [deletedFlashcardIds, setDeletedFlashcardIds] = useState<number[]>([]);
  const { t } = useTranslation("lessons");

  const { data: sections } = useGetSectionsQuery();
  const { lessonId, sectionId: sectionIdFromUrl } = useParams<{
    lessonId: string;
    sectionId: string;
  }>();

  const dispatch = useDispatch();

  const { control, register, handleSubmit, watch } = useForm<NewLesson>({
    defaultValues: initialValues,
  });
  const isLanguageLesson = watch("isLanguageLesson");

  const { fields, append, remove } = useFieldArray<
    NewLesson,
    "phrasePairs",
    "uid"
  >({
    control,
    name: "phrasePairs",
    keyName: "uid",
  });

  const onDeleteFlashcard = (pairId: number | undefined, index: number) => {
    if (lessonId && pairId !== undefined) {
      setDeletedFlashcardIds((currentIds) => [...currentIds, pairId]);
    }

    remove(index);
  };

  const submitForm = async (data: NewLesson) => {
    if (lessonId && deletedFlashcardIds.length > 0) {
      try {
        await Promise.all(
          deletedFlashcardIds.map((pairId) =>
            deleteFlashcard({
              lessonId,
              pairId,
            }).unwrap()
          )
        );
      } catch (error: unknown) {
        dispatch(
          showNotification({
            message: t("notifications.flashcardDeleteFailed"),
            severity: "error",
          })
        );
        return;
      }
    }
    await onSubmit(data);
  };

  const handleAddVocabulary = () => {
    append({ phraseOne: "", phraseTwo: "" });

    requestAnimationFrame(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    });
  };

  const hasSection = sections && sections?.results.length > 0;
  const sectionsList = sections ? sections.results : [];
  const isEditMode = Boolean(lessonId);

  return (
    <form onSubmit={handleSubmit(submitForm)}>
      <Grid container spacing={2} direction="column" xs={6}>
        <Grid item>
          <FormInput
            fullWidth
            variant="outlined"
            required
            label={t("fields.title")}
            {...register("title")}
          />
        </Grid>
        <Grid item>
          <FormInput
            label={t("fields.description")}
            fullWidth
            required
            variant="outlined"
            {...register("description")}
          />
        </Grid>
        <Grid item>
          <Controller
            name="isLanguageLesson"
            control={control}
            render={({ field: { value, onChange, ...field } }) => (
              <FormControlLabel
                label={t("fields.isLanguageLesson")}
                control={
                  <Switch
                    {...field}
                    checked={value}
                    onChange={(_, checked) => onChange(checked)}
                  />
                }
              />
            )}
          />
        </Grid>
        {isLanguageLesson && (
          <Grid item sx={{ display: "flex", gap: 2 }}>
            {(["sourceLanguage", "targetLanguage"] as const).map((name) => (
              <Grid key={name} sx={{ flex: 1, minWidth: 0 }}>
                <Controller
                  name={name}
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth required>
                      <InputLabel id={`${name}-label`}>
                        {t(`fields.${name}`)}
                      </InputLabel>
                      <FormSelect
                        {...field}
                        labelId={`${name}-label`}
                        id={name}
                        label={t(`fields.${name}`)}
                        required
                      >
                        {Array.from(
                          new Set([
                            ...LESSON_LANGUAGES,
                            ...(field.value ? [field.value] : []),
                          ])
                        ).map((language) => (
                          <FormMenuItem key={language} value={language}>
                            {t(`languages.${language}`, {
                              defaultValue: language,
                            })}
                          </FormMenuItem>
                        ))}
                      </FormSelect>
                    </FormControl>
                  )}
                />
              </Grid>
            ))}
          </Grid>
        )}
        {(!sectionIdFromUrl || isEditMode) && hasSection ? (
          <Grid item>
            <Controller
              name="section"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel id="sections">{t("fields.section")}</InputLabel>
                  <FormSelect
                    labelId="sections"
                    id="sections"
                    label={t("fields.section")}
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value === "" ? null : Number(value));
                    }}
                    endAdornment={
                      field.value && (
                        <IconButton
                          sx={{
                            mr: 2,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            field.onChange(null);
                          }}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      )
                    }
                  >
                    {sectionsList?.map(({ id, title }) => (
                      <FormMenuItem key={id} value={id}>
                        {title}
                      </FormMenuItem>
                    ))}
                  </FormSelect>
                </FormControl>
              )}
            />
          </Grid>
        ) : null}
      </Grid>
      {fields.map((item, index) => (
        <VocabularyRowStyled key={item.id} container columns={14} spacing={0}>
          <Grid item xs>
            <Controller
              name={`phrasePairs.${index}.phraseOne`}
              control={control}
              render={({ field }) => (
                <>
                  <InputLabel htmlFor="phraseOne">
                    {t("fields.phrase")}
                  </InputLabel>
                  <InputField
                    id="phraseOne"
                    {...field}
                    placeholder={index === 0 ? FORM_PLACEHOLDERS.phrase : ""}
                  />
                </>
              )}
            />
          </Grid>
          <Grid item xs>
            <Controller
              name={`phrasePairs.${index}.phraseTwo`}
              control={control}
              render={({ field }) => (
                <>
                  <InputLabel htmlFor="phraseTwo">
                    {t("fields.translation")}
                  </InputLabel>
                  <InputField
                    id="phraseTwo"
                    {...field}
                    placeholder={
                      index === 0 ? FORM_PLACEHOLDERS.translation : ""
                    }
                  />
                </>
              )}
            />
          </Grid>
          <Grid item xs="auto">
            <IconButton
              aria-label="delete"
              onClick={() => onDeleteFlashcard(item.id, index)}
            >
              <DeleteIcon />
            </IconButton>
          </Grid>
        </VocabularyRowStyled>
      ))}
      <Grid container justifyContent="center">
        <ButtonAddVocabulary
          variant="contained"
          endIcon={<AddIcon />}
          onClick={handleAddVocabulary}
        >
          {t("actions.addVocabulary")}
        </ButtonAddVocabulary>
      </Grid>
      <LessonFooter>
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 2,
            width: "100%",
          }}
        >
          <ButtonCancelLesson
            variant="outlined"
            type="button"
            onClick={onCancel}
          >
            {t("actions.cancel")}
          </ButtonCancelLesson>

          <ButtonCreateLesson variant="contained" color="primary" type="submit">
            {lessonId ? t("actions.update") : t("actions.create")}
          </ButtonCreateLesson>
        </Box>
      </LessonFooter>
    </form>
  );
};

export default LessonForm;
