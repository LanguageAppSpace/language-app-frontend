import { Section } from "@/interface";
import { Box, Typography, IconButton, Divider, Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import folderImg from "@/assets/images/folder.png";
import { Link, useNavigate, generatePath } from "react-router-dom";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import { ROUTE } from "@/config/route.config";
import { useTranslation } from "react-i18next";
import ReviewBanner from "@/UserDashboard/Sections/ReviewBanner";

interface SectionCard {
  section: Section;
  onEdit?: (section: Section) => void;
  onDelete?: (section: Section) => void;
}

const SectionCard: React.FC<SectionCard> = ({ section, onEdit, onDelete }) => {
  const { title, description, lessons, reviewCount } = section;
  const displayedReviewCount = Number(reviewCount);
  const navigate = useNavigate();
  const { t } = useTranslation("lessons");

  return (
    <SectionCardWrapper
      $border={section.color}
      onClick={() =>
        navigate(generatePath(ROUTE.SECTION, { sectionId: String(section.id) }))
      }
    >
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img src={folderImg} alt="folder" style={{ maxHeight: "25px" }} />
          <Typography
            variant="h6"
            color="primary"
            sx={{ overflowWrap: "anywhere" }}
          >
            {title}
          </Typography>
        </Box>
        <IconsRow>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(section);
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          {section.title !== "Other" && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(section);
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
        </IconsRow>
      </Box>
      <Typography
        variant="body2"
        color="primary.light"
        sx={{ overflowWrap: "anywhere" }}
      >
        {description}
      </Typography>
      {displayedReviewCount && displayedReviewCount > 0 && (
        <ReviewBanner
          count={displayedReviewCount}
          onReview={(event) => {
            event.stopPropagation();
            navigate(
              generatePath(ROUTE.SECTION_FLASHCARDS_REVIEW, {
                sectionId: String(section.id),
              })
            );
          }}
        />
      )}

      <Divider sx={{ mt: "auto" }} />
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="body1" color="primary">
          {t("counts.lesson", { count: lessons.length })}
        </Typography>
        <Link
          to={generatePath(ROUTE.CREATE_LESSON_IN_SECTION, {
            sectionId: String(section.id),
          })}
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="contained"
            startIcon={<AddCircleIcon />}
            size="small"
          >
            {t("actions.add")}
          </Button>
        </Link>
      </Box>
    </SectionCardWrapper>
  );
};

export default SectionCard;

const SectionCardWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== "$border",
})<{ $border: string }>`
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  gap: 20px;
  transition: all 0.25s ease;
  border-color: ${(props) => props.$border};
  border-width: 2px;
  border-style: solid;
  cursor: pointer;
  &:hover {
    box-shadow: 0px 10px 24px rgba(0, 0, 0, 0.12);
    filter: brightness(1.03);
  }
`;

const IconsRow = styled(Box)`
  display: flex;
  gap: 6px;
  button svg {
    font-size: 20px;
  }
`;
