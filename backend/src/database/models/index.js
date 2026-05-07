import mongoose from "mongoose";

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "recruiter", "candidate"],
      default: "candidate",
      index: true
    },
    profile: {
      headline: String,
      totalExperienceYears: Number,
      targetRoles: [String],
      skills: [String]
    }
  },
  { timestamps: true }
);

const resumeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    templateKey: { type: String, required: true, index: true },
    profileSnapshot: { type: Object, default: {} },
    canonicalSections: [
      {
        key: String,
        title: String,
        content: [String],
        order: Number
      }
    ],
    activeVersionId: { type: Schema.Types.ObjectId, ref: "ResumeVersion", default: null },
    tags: [String]
  },
  { timestamps: true }
);
resumeSchema.index({ userId: 1, updatedAt: -1 });

const resumeVersionSchema = new Schema(
  {
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    versionLabel: { type: String, required: true },
    source: { type: String, enum: ["base", "jd_optimized"], required: true },
    jobDescriptionId: { type: Schema.Types.ObjectId, ref: "JobAnalysis", default: null, index: true },
    renderedSections: [
      {
        key: String,
        title: String,
        content: [String],
        order: Number
      }
    ],
    atsScore: { type: Number, default: 0 },
    matchScore: { type: Number, default: 0 },
    missingSkills: [String],
    suggestions: [String]
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
resumeVersionSchema.index({ resumeId: 1, createdAt: -1 });

const jobAnalysisSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sourceType: { type: String, enum: ["text", "url"], required: true },
    sourceUrl: String,
    rawText: { type: String, required: true },
    normalizedText: { type: String, required: true },
    targetRole: String,
    extracted: {
      requiredSkills: [String],
      tools: [String],
      experienceRequirements: [String],
      actionVerbs: [String],
      responsibilities: [String]
    },
    scoring: {
      semanticScore: Number,
      keywordOverlapScore: Number,
      atsScore: Number,
      overallMatchScore: Number
    },
    missingSkills: [String]
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
jobAnalysisSchema.index({ userId: 1, createdAt: -1 });
jobAnalysisSchema.index({ "extracted.requiredSkills": 1 });

const portfolioSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeVersionId: { type: Schema.Types.ObjectId, ref: "ResumeVersion", required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    theme: { type: String, default: "graphite" },
    hero: {
      headline: String,
      summary: String
    },
    experiences: [Object],
    projects: [Object],
    socialLinks: [Object],
    publishedAt: Date
  },
  { timestamps: true }
);

const analyticsSnapshotSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", required: true, index: true },
    resumeVersionId: { type: Schema.Types.ObjectId, ref: "ResumeVersion", required: true, index: true },
    jobDescriptionId: { type: Schema.Types.ObjectId, ref: "JobAnalysis", required: true, index: true },
    matchScore: Number,
    atsScore: Number,
    missingSkillCount: Number,
    optimizationDelta: Number
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const UserModel = model("User", userSchema);
export const ResumeModel = model("Resume", resumeSchema);
export const ResumeVersionModel = model("ResumeVersion", resumeVersionSchema);
export const JobAnalysisModel = model("JobAnalysis", jobAnalysisSchema);
export const PortfolioModel = model("Portfolio", portfolioSchema);
export const AnalyticsSnapshotModel = model("AnalyticsSnapshot", analyticsSnapshotSchema);
