import { Box, Typography, styled, keyframes } from "@mui/material";
import Flashcard from "@/Lessons/Flashcards/components/Flashcard";
import FlashcardSlider from "@/Lessons/Flashcards/components/FlashcardSlider";
import { useFlashcardsContext } from "@/Lessons/Flashcards/hooks/useFlashcardsContext";
import FlashcardsReviewSummary from "@/Lessons/Flashcards/FlashcardsReview/FlashcardsReviewSummary";
import React from "react";
import { ReviewFeedback } from "@/Lessons/Flashcards/context/FlashcardsContext";
import { LessonSessionProgressBar } from "@/Lessons/Flashcards/components/LessonSessionProgressBar";
import { useTranslation } from "react-i18next";
import useSwipe from "@/Lessons/Flashcards/hooks/useSwipe";

// TODO: Replace these mock codes with source/target languages from lesson data.
const MOCK_SOURCE_LANGUAGE = "pl-PL";
const MOCK_TARGET_LANGUAGE = "en-US";

interface FlashcardsLayout {
  children: React.ReactNode;
}

const FlashcardsLayout: React.FC<FlashcardsLayout> = ({ children }) => {
  const { t } = useTranslation("flashcards");
  const {
    lesson,
    phrases,
    currentIndex,
    flipped,
    handleFlip,
    setCurrentIndex,
    isSliding,
    slideDirection,
    handleTransitionEnd,
    isReviewFinished,
    reviewFeedback,
    mode,
    setReviewFeedback,
    handleNext,
    handlePrevious,
    handleReviewAnswer,
  } = useFlashcardsContext();

  const { onPointerCancel, onPointerDown, onPointerUp } = useSwipe({
    onSwipeLeft: () => {
      if (mode === "browse") {
        handlePrevious();
        return;
      }

      handleReviewAnswer(false);
    },
    onSwipeRight: () => {
      if (mode === "browse") {
        handleNext();
        return;
      }

      handleReviewAnswer(true);
    },
    minSwipeDistance: 40,
  });

  if (isReviewFinished) {
    return (
      <FlashcardPageWrapper>
        <FlashcardsReviewSummary />
      </FlashcardPageWrapper>
    );
  }

  const currentPhrase = phrases[currentIndex];

  return (
    <FlashcardPageWrapper>
      <FlashcardContainer>
        <Typography variant="h4" color="primary">
          {lesson.title}
        </Typography>

        <LessonSessionProgressBar
          activeIndex={currentIndex}
          totalPhrases={phrases.length}
        />
        <FlashcardStage
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
        >
          <FlashcardSlider
            isSliding={isSliding}
            slideDirection={slideDirection}
            onTransitionEnd={() =>
              handleTransitionEnd(currentIndex, setCurrentIndex)
            }
            mode={mode}
          >
            <Flashcard
              phraseOne={currentPhrase.phraseOne}
              phraseTwo={currentPhrase.phraseTwo}
              phraseLanguage={MOCK_SOURCE_LANGUAGE}
              translationLanguage={MOCK_TARGET_LANGUAGE}
              flipped={flipped}
              onFlip={handleFlip}
              key={currentPhrase.id ?? currentIndex}
              disableFlipAnimation={
                mode === "review" && Boolean(reviewFeedback)
              }
            />
          </FlashcardSlider>

          {reviewFeedback && (
            <FlashcardOverlayCard
              reviewFeedback={reviewFeedback}
              onAnimationEnd={() => setReviewFeedback(null)}
            >
              {reviewFeedback === "correct"
                ? t("review.known")
                : t("review.stillLearning")}
            </FlashcardOverlayCard>
          )}
        </FlashcardStage>

        <FlashcardControls>{children}</FlashcardControls>
      </FlashcardContainer>
    </FlashcardPageWrapper>
  );
};

export default FlashcardsLayout;

export const FlashcardPageWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  padding: theme.spacing(4),
}));

export const FlashcardContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: theme.spacing(3),
  marginTop: theme.spacing(4),
  maxWidth: 600,
  width: "100%",
}));

export const FlashcardControls = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
}));

export const FlashcardStage = styled(Box)(() => ({
  position: "relative",
  width: "100%",
  height: "clamp(200px, 40vh, 400px)",
  isolation: "isolate",
  touchAction: "pan-y",
  userSelect: "none",
}));

const overlayCorrect = keyframes`
  0% {
    opacity: 0;
    transform: translateX(0) scale(.98) rotateZ(0deg);
  }

  18% {
    opacity: 1;
    transform: translateX(0) scale(1.02) rotateZ(0deg);
  }

  60% {
    opacity: 1;
    transform: translateX(18px) scale(1) rotateZ(2deg);
  }

  100% {
    opacity: 0;
    transform: translateX(26px) scale(1) rotateZ(4deg);
  }
`;

const overlayIncorrect = keyframes`
  0% {
    opacity: 0;
    transform: translateX(0) scale(.98) rotateZ(0deg);
  }

  18% {
    opacity: 1;
    transform: translateX(0) scale(1.02) rotateZ(0deg);
  }

  60% {
    opacity: 1;
    transform: translateX(-18px) scale(1) rotateZ(-2deg);
  }

  100% {
    opacity: 0;
    transform: translateX(-26px) scale(1) rotateZ(-4deg);
  }
`;

const FlashcardOverlayCard = styled(Box, {
  shouldForwardProp: (prop) => prop !== "reviewFeedback",
})<{ reviewFeedback: ReviewFeedback }>(({ theme, reviewFeedback }) => ({
  position: "absolute",
  inset: 0,
  zIndex: 10,
  display: "grid",
  placeItems: "center",
  pointerEvents: "none",
  borderRadius: theme.spacing(1),
  backgroundColor: theme.palette.primary.main,
  boxShadow: theme.shadows[6],
  border: `4px solid ${
    reviewFeedback === "correct"
      ? theme.palette.success.main
      : theme.palette.error.main
  }`,
  color:
    reviewFeedback === "correct"
      ? theme.palette.success.light
      : theme.palette.error.light,

  fontWeight: 800,
  fontSize: "36px",
  animation: `${
    reviewFeedback === "correct" ? overlayCorrect : overlayIncorrect
  } 500ms ease-out both`,
}));
