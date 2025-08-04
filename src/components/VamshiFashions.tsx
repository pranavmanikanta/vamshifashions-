import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Sparkles, User, Baby, Heart, Download, Eye, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";

interface FormData {
  dateOfBirth: Date | null;
  occasion: string;
  shoppingFor: string;
}

interface SubmissionRecord {
  id: string;
  timestamp: string;
  dateOfBirth: string;
  occasion: string;
  shoppingFor: string;
  occasionLabel: string;
  shoppingForLabel: string;
}

const occasions = [
  { id: "birthday", label: "Birthday", emoji: "🎂" },
  { id: "anniversary", label: "Anniversary", emoji: "💕" },
  { id: "diwali", label: "Diwali", emoji: "🪔" },
  { id: "eid", label: "Eid", emoji: "🌙" },
  { id: "christmas", label: "Christmas", emoji: "🎄" },
  { id: "wedding", label: "Wedding", emoji: "💒" },
  { id: "newyear", label: "New Year", emoji: "🎊" },
  { id: "casual", label: "Casual Wear", emoji: "👕" },
  { id: "party", label: "Party", emoji: "🎉" },
  { id: "office", label: "Office Wear", emoji: "💼" },
];

const genderOptions = [
  { id: "male", label: "Male", icon: User, emoji: "👨" },
  { id: "female", label: "Female", icon: Heart, emoji: "👩" },
  { id: "child", label: "Child", icon: Baby, emoji: "👶" },
];

export default function VamshiFashions() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    dateOfBirth: null,
    occasion: "",
    shoppingFor: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Custom DatePicker component
  const CustomDatePicker = ({ selected, onChange, placeholder }: any) => {
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const date = e.target.value ? new Date(e.target.value) : null;
      onChange(date);
    };

    const formatDate = (date: Date | null) => {
      if (!date) return "";
      return date.toISOString().split("T")[0];
    };

    return (
      <input
        type="date"
        value={formatDate(selected)}
        onChange={handleDateChange}
        placeholder={placeholder}
        className="w-80 p-4 text-lg text-center border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-all duration-300"
        max={new Date().toISOString().split("T")[0]}
      />
    );
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleDateChange = (date: Date | null) => {
    setFormData({ ...formData, dateOfBirth: date });
  };

  const handleOccasionSelect = (occasion: string) => {
    setFormData({ ...formData, occasion });
  };

  const handleGenderSelect = (gender: string) => {
    setFormData({ ...formData, shoppingFor: gender });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    const occasionLabel = occasions.find((o) => o.id === formData.occasion)?.label || formData.occasion;
    const shoppingForLabel = genderOptions.find((g) => g.id === formData.shoppingFor)?.label || formData.shoppingFor;

    const submissionData: SubmissionRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(),
      dateOfBirth: formData.dateOfBirth?.toLocaleDateString() || "",
      occasion: formData.occasion,
      shoppingFor: formData.shoppingFor,
      occasionLabel,
      shoppingForLabel,
    };

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setSubmissions((prev) => [...prev, submissionData]);

      alert("Thank you! Your preferences have been saved successfully.");

      // Reset form
      setFormData({
        dateOfBirth: null,
        occasion: "",
        shoppingFor: "",
      });
      setCurrentStep(0);
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Sorry, there was an error saving your preferences. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.dateOfBirth !== null;
      case 2:
        return formData.occasion !== "";
      case 3:
        return formData.shoppingFor !== "";
      default:
        return true;
    }
  };

  const getPersonalizedMessage = () => {
    if (formData.dateOfBirth) {
      const today = new Date();
      const birthday = new Date(formData.dateOfBirth);
      birthday.setFullYear(today.getFullYear());

      const timeDiff = birthday.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      if (daysDiff >= 0 && daysDiff <= 30) {
        return "🎉 Your birthday is coming soon! Let's find something special!";
      }
    }
    return "Let's find your perfect outfit! ✨";
  };

  const downloadCSV = () => {
    if (submissions.length === 0) {
      alert("No data to export!");
      return;
    }

    const headers = ["Submission ID", "Timestamp", "Date of Birth", "Occasion", "Shopping For"];
    const csvContent = [
      headers.join(","),
      ...submissions.map((sub) =>
        [
          sub.id,
          `"${sub.timestamp}"`,
          `"${sub.dateOfBirth}"`,
          `"${sub.occasionLabel}"`,
          `"${sub.shoppingForLabel}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Vamshi_Fashions_Data_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcel = () => {
    if (submissions.length === 0) {
      alert("No data to export!");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(submissions, {
      header: ["id", "timestamp", "dateOfBirth", "occasionLabel", "shoppingForLabel"],
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Submissions");

    XLSX.writeFile(workbook, `Vamshi_Fashions_Data_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      setSubmissions([]);
      alert("All data has been cleared successfully.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Admin Panel Toggle */}
        <div className="mb-4 text-right">
          <button
            onClick={() => setShowAdminPanel(!showAdminPanel)}
            className="text-sm bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg transition-colors duration-300"
          >
            {showAdminPanel ? "Hide Admin Panel" : "Show Admin Panel"}
          </button>
        </div>

        {/* Admin Panel */}
        <AnimatePresence>
          {showAdminPanel && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg transform transition-all duration-300"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4">Admin Panel</h3>

              <div className="flex flex-wrap gap-4 mb-4">
                <button
                  onClick={() => setShowAdminPanel(false)}
                  className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Data ({submissions.length})</span>
                </button>

                <button
                  onClick={downloadCSV}
                  disabled={submissions.length === 0}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-300 ${
                    submissions.length > 0
                      ? "bg-green-500 hover:bg-green-600 text-white"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download CSV</span>
                </button>

                <button
                  onClick={downloadExcel}
                  disabled={submissions.length === 0}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-300 ${
                    submissions.length > 0
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download Excel</span>
                </button>

                <button
                  onClick={clearAllData}
                  disabled={submissions.length === 0}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-300 ${
                    submissions.length > 0
                      ? "bg-red-500 hover:bg-red-600 text-white"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All</span>
                </button>
              </div>

              {/* Data Preview */}
              {submissions.length > 0 && (
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left p-2">Timestamp</th>
                        <th className="text-left p-2">DOB</th>
                        <th className="text-left p-2">Occasion</th>
                        <th className="text-left p-2">Shopping For</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.slice(-5).map((sub) => (
                        <tr key={sub.id} className="border-b">
                          <td className="p-2">{sub.timestamp}</td>
                          <td className="p-2">{sub.dateOfBirth}</td>
                          <td className="p-2">{sub.occasionLabel}</td>
                          <td className="p-2">{sub.shoppingForLabel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {submissions.length > 5 && (
                    <p className="text-xs text-gray-500 mt-2">Showing last 5 entries. Download CSV or Excel for complete data.</p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-center space-x-2 mb-4">
            {[0, 1, 2, 3].map((step) => (
              <motion.div
                key={step}
                animate={{ scale: step === currentStep ? 1.2 : 1 }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  step <= currentStep ? "bg-gradient-to-r from-purple-500 to-pink-500" : "bg-gray-200"
                }`}
              />
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">Step {currentStep + 1} of 4</div>
        </div>

        {/* Welcome Step */}
        <AnimatePresence mode="wait">
          {currentStep === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="text-center"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl">
                <motion.h1
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4"
                >
                  👋 Welcome to Vamshi Fashions!
                </motion.h1>

                <p className="text-xl text-gray-600 mb-8 leading-relaxed">Let's help you find your perfect outfit.</p>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Let's Get Started! ✨
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Date of Birth Step */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="text-center"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="flex justify-center mb-6"
                >
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full">
                    <Calendar className="w-8 h-8 text-white" />
                  </div>
                </motion.div>

                <h2 className="text-3xl font-bold text-gray-800 mb-4">When's your birthday? 🎂</h2>

                <p className="text-gray-600 mb-8">We'd love to wish you on your special day!</p>

                <div className="flex justify-center mb-8">
                  <CustomDatePicker
                    selected={formData.dateOfBirth}
                    onChange={handleDateChange}
                    placeholder="Select your birth date"
                  />
                </div>

                {formData.dateOfBirth && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-purple-600 font-medium mb-6 transition-opacity duration-300"
                  >
                    {getPersonalizedMessage()}
                  </motion.p>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className={`px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 ${
                    canProceed()
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Continue
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Special Occasion Step */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="text-center"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="flex justify-center mb-6"
                >
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                </motion.div>

                <h2 className="text-3xl font-bold text-gray-800 mb-4">What's the occasion? ✨</h2>

                <p className="text-gray-600 mb-8">Choose the occasion to get personalized recommendations</p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                  {occasions.map((occasion) => (
                    <motion.button
                      key={occasion.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleOccasionSelect(occasion.id)}
                      className={`p-4 rounded-2xl transition-all duration-300 ${
                        formData.occasion === occasion.id
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      }`}
                    >
                      <div className="text-2xl mb-2">{occasion.emoji}</div>
                      <div className="font-medium text-sm">{occasion.label}</div>
                    </motion.button>
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className={`px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 ${
                    canProceed()
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Continue
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Shopping For Step */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="text-center"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Who are you shopping for? 👥</h2>

                <p className="text-gray-600 mb-8">Select the category to explore our collections</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {genderOptions.map((option) => {
                    const IconComponent = option.icon;
                    return (
                      <motion.button
                        key={option.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleGenderSelect(option.id)}
                        className={`p-8 rounded-3xl transition-all duration-300 ${
                          formData.shoppingFor === option.id
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                        }`}
                      >
                        <div className="text-4xl mb-4">{option.emoji}</div>
                        <IconComponent className="w-8 h-8 mx-auto mb-4" />
                        <div className="font-semibold text-lg">{option.label}</div>
                      </motion.button>
                    );
                  })}
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className={`px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 ${
                    canProceed() && !isSubmitting
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    "Explore Collections 🎁"
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back Button */}
        {currentStep > 0 && (
          <div className="text-center mt-6 transition-opacity duration-300">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentStep(currentStep - 1)}
              className="text-gray-500 hover:text-gray-700 transition-colors duration-300"
            >
              ← Back
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}