import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  ArrowRight, ArrowLeft, CheckCircle, User, MapPin, FileText, 
  Loader2, Upload, Video, HelpCircle, Send, Instagram, Facebook,
  MessageCircle, FileCheck, ClipboardList
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const nigerianStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo",
  "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa",
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba",
  "Yobe", "Zamfara"
];

const skillOptions = [
  { value: "welding", label: "Welding & Fabrication" },
  { value: "graphics_design", label: "Graphics Design" },
  { value: "ui_ux", label: "UI/UX Design" },
  { value: "photography", label: "Photography" },
  { value: "carpentry", label: "Carpentry" },
  { value: "tiling_pop", label: "Tiling & POP" },
  { value: "aluminum", label: "Aluminum Fabrication" },
  { value: "entrepreneurship", label: "Entrepreneurship" }
];

// Pool of screening questions
const questionPool = [
  { id: 1, question: "How do you handle challenges or setbacks?", options: ["Give up easily", "Seek help immediately", "Analyze and find solutions", "Ignore and move on"] },
  { id: 2, question: "What motivates you to learn new skills?", options: ["Financial gain only", "Personal growth", "Career advancement", "Family expectations"] },
  { id: 3, question: "How would you describe your work ethic?", options: ["Work only when supervised", "Self-motivated and dedicated", "Prefer minimal effort", "Inconsistent"] },
  { id: 4, question: "How do you prefer to learn?", options: ["Reading only", "Hands-on practice", "Watching videos", "Group discussions"] },
  { id: 5, question: "What is your availability for training?", options: ["Full-time", "Part-time mornings", "Part-time evenings", "Weekends only"] },
  { id: 6, question: "How do you handle working in a team?", options: ["Prefer working alone", "Collaborate well with others", "Lead the team", "Follow instructions only"] },
  { id: 7, question: "What are your career goals after training?", options: ["Get employed", "Start my own business", "Further education", "Not sure yet"] },
  { id: 8, question: "How do you manage your time?", options: ["Plan and prioritize", "Work on deadlines only", "Struggle with time management", "Go with the flow"] },
  { id: 9, question: "How familiar are you with digital tools?", options: ["Very comfortable", "Somewhat familiar", "Basic knowledge", "No experience"] },
  { id: 10, question: "What is your communication style?", options: ["Direct and clear", "Detailed and thorough", "Brief and to the point", "Prefer written over verbal"] },
  { id: 11, question: "How do you respond to feedback?", options: ["Welcome constructive criticism", "Take it personally", "Ignore it", "Defend my position"] },
  { id: 12, question: "What describes your problem-solving approach?", options: ["Creative and innovative", "Follow established methods", "Ask for guidance", "Trial and error"] },
  { id: 13, question: "How committed are you to completing this program?", options: ["Very committed", "Somewhat committed", "Will try my best", "Uncertain"] },
  { id: 14, question: "How do you handle stress?", options: ["Stay calm and focused", "Get anxious but manage", "Avoid stressful situations", "Struggle to cope"] },
  { id: 15, question: "What is your experience with vocational training?", options: ["Previous formal training", "Self-taught skills", "Some informal experience", "No prior experience"] },
  { id: 16, question: "How do you stay updated with industry trends?", options: ["Follow online resources", "Attend workshops", "Learn from peers", "Don't actively follow"] },
  { id: 17, question: "What role does community play in your goals?", options: ["Want to give back", "Personal success first", "Balance both", "Not a priority"] },
  { id: 18, question: "How do you approach new technologies?", options: ["Eager to learn", "Cautious but willing", "Prefer traditional methods", "Avoid if possible"] },
  { id: 19, question: "What is your financial situation regarding training?", options: ["Can support myself", "Need some assistance", "Fully dependent on support", "Have sponsorship"] },
  { id: 20, question: "How important is certification to you?", options: ["Very important", "Somewhat important", "Skills matter more", "Not important"] }
];

const formSchema = z.object({
  // Step 1: Personal Info
  full_name: z.string().min(3, "Full name must be at least 3 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  age: z.number().min(18, "You must be at least 18 years old").max(35, "Maximum age is 35 years"),
  location: z.string().min(3, "Please enter your city/town"),
  state: z.string().min(1, "Please select your state"),
  skill_interest: z.string().min(1, "Please select a skill"),
  // Step 2: Documents (file names stored)
  birth_certificate: z.string().optional(),
  education_certificate: z.string().optional(),
  passport_photo: z.string().optional(),
  // Step 3: Video
  video_link: z.string().optional(),
  social_tags_confirmed: z.boolean().optional(),
  // Step 4: Screening answers
  screening_answers: z.record(z.string()).optional(),
  // Step 5: Final
  motivation: z.string().min(50, "Please write at least 50 characters about your motivation"),
  terms_accepted: z.boolean().optional()
});

// Video step hidden but code kept - skipping step 3
const steps = [
  { id: 1, title: "Personal Info", icon: User, description: "Basic details" },
  { id: 2, title: "Documents", icon: FileText, description: "Upload files" },
  // { id: 3, title: "Video", icon: Video, description: "1-min video" }, // HIDDEN - kept for future use
  { id: 4, title: "Screening", icon: HelpCircle, description: "Questions" },
  { id: 5, title: "Motivation", icon: ClipboardList, description: "Your story" },
  { id: 6, title: "Submit", icon: Send, description: "Review & send" },
];

export default function ApplicationPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState({
    birth_certificate: null,
    education_certificate: null,
    passport_photo: null
  });

  // Generate random 10 questions for this applicant
  const screeningQuestions = useMemo(() => {
    const shuffled = [...questionPool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 10);
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      age: undefined,
      location: "",
      state: "",
      skill_interest: "",
      birth_certificate: "",
      education_certificate: "",
      passport_photo: "",
      video_link: "",
      social_tags_confirmed: false,
      screening_answers: {},
      motivation: "",
      terms_accepted: false
    }
  });

  const watchedValues = watch();

  const validateStep = async (step) => {
    let fields = [];
    switch (step) {
      case 1:
        fields = ['full_name', 'email', 'phone', 'age', 'location', 'state', 'skill_interest'];
        break;
      case 2:
        // Documents are optional but encouraged
        return true;
      case 3:
        // Video is optional
        return true;
      case 4:
        // Screening questions - check if all answered
        const answers = watchedValues.screening_answers || {};
        if (Object.keys(answers).length < 10) {
          toast.error("Please answer all screening questions");
          return false;
        }
        return true;
      case 5:
        fields = ['motivation'];
        break;
      case 6:
        return true;
      default:
        return true;
    }
    return await trigger(fields);
  };

  // Steps that are active (video step 3 is hidden)
  const activeSteps = [1, 2, 4, 5, 6];
  
  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 6) {
      // Skip step 3 (video)
      let nextStepNum = currentStep + 1;
      if (nextStepNum === 3) nextStepNum = 4;
      setCurrentStep(nextStepNum);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      // Skip step 3 (video)
      let prevStepNum = currentStep - 1;
      if (prevStepNum === 3) prevStepNum = 2;
      setCurrentStep(prevStepNum);
      window.scrollTo(0, 0);
    }
  };

  const handleFileUpload = async (field, e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or PDF file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 10MB');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadedFiles(prev => ({ 
        ...prev, 
        [field]: { name: file.name, id: response.data.id, path: response.data.storage_path }
      }));
      setValue(field, response.data.id);
      toast.success(`${file.name} uploaded successfully`);
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Failed to upload file. Please try again.');
    }
  };

  const handleScreeningAnswer = (questionId, answer) => {
    const currentAnswers = watchedValues.screening_answers || {};
    setValue('screening_answers', { ...currentAnswers, [questionId]: answer });
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Prepare submission data with documents and screening answers
      const submissionData = {
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        age: data.age,
        location: data.location,
        state: data.state,
        skill_interest: data.skill_interest,
        employment_status: "applicant",
        education_level: data.education_certificate ? "documented" : "undocumented",
        motivation: data.motivation,
        // Include documents info
        documents: {
          birth_certificate: uploadedFiles.birth_certificate ? {
            id: uploadedFiles.birth_certificate.id,
            name: uploadedFiles.birth_certificate.name,
            path: uploadedFiles.birth_certificate.path
          } : null,
          education_certificate: uploadedFiles.education_certificate ? {
            id: uploadedFiles.education_certificate.id,
            name: uploadedFiles.education_certificate.name,
            path: uploadedFiles.education_certificate.path
          } : null,
          passport_photo: uploadedFiles.passport_photo ? {
            id: uploadedFiles.passport_photo.id,
            name: uploadedFiles.passport_photo.name,
            path: uploadedFiles.passport_photo.path
          } : null
        },
        // Include screening answers with question text
        screening_answers: screeningQuestions.map(q => ({
          question_id: q.id,
          question: q.question,
          answer: data.screening_answers?.[q.id] || ''
        })),
        // Video link (kept but optional since step is hidden)
        video_link: data.video_link || ''
      };

      await axios.post(`${API}/applications`, submissionData);
      setIsSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (error) {
      const message = error.response?.data?.detail || "Failed to submit application";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-slate-50" data-testid="application-success">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full mx-4 bg-white rounded-3xl p-10 shadow-xl text-center"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Application Submitted!</h2>
          <p className="text-slate-600 mb-6">
            Thank you for applying to WINDS Empowerment Initiative! We have received your application. 
            Please check your email regularly for interview updates and next steps.
          </p>
          
          <div className="bg-blue-50 rounded-xl p-6 mb-6 text-left">
            <h3 className="font-semibold text-blue-900 mb-3">Next Steps:</h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                Check your email for confirmation
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                Watch for interview invitation
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                Follow us on social media for updates
              </li>
            </ul>
          </div>

          <div className="flex justify-center gap-4 mb-6">
            <a href="https://instagram.com/windsempowerment" target="_blank" rel="noopener noreferrer"
               className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white hover:opacity-80 transition-opacity">
              <Instagram className="w-6 h-6" />
            </a>
            <a href="https://facebook.com/windsempowerment" target="_blank" rel="noopener noreferrer"
               className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white hover:opacity-80 transition-opacity">
              <Facebook className="w-6 h-6" />
            </a>
            <a href="https://tiktok.com/@windsempowerment" target="_blank" rel="noopener noreferrer"
               className="w-12 h-12 rounded-full bg-black flex items-center justify-center text-white hover:opacity-80 transition-opacity">
              <Video className="w-6 h-6" />
            </a>
          </div>

          <Button
            onClick={() => window.location.href = '/'}
            className="w-full bg-blue-600 hover:bg-blue-700"
            data-testid="back-to-home-btn"
          >
            Back to Home
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" data-testid="application-page">
      {/* Hero Section */}
      <section className="py-12 relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #3B82F6 100%)'
      }}>
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #FACC15 0%, transparent 70%)' }}
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
              Apply to WINDS Empowerment
            </h1>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Complete all steps to submit your application
            </p>
          </motion.div>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress Steps */}
          <div className="mb-10 overflow-x-auto pb-4">
            <div className="flex justify-between items-center min-w-[600px]">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                        currentStep > step.id
                          ? 'bg-green-500 text-white'
                          : currentStep === step.id
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                      data-testid={`step-indicator-${step.id}`}
                    >
                      {currentStep > step.id ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <step.icon className="w-6 h-6" />
                      )}
                    </div>
                    <span className={`mt-2 text-xs font-medium text-center ${
                      currentStep >= step.id ? 'text-blue-600' : 'text-slate-400'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-3 min-w-[40px] ${
                      currentStep > step.id ? 'bg-green-500' : 'bg-slate-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-10">
            <form onSubmit={handleSubmit(onSubmit)}>
              <AnimatePresence mode="wait">
                {/* Step 1: Personal Info */}
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 1: Personal Information</h2>
                      <p className="text-slate-500 mt-1">Fill out the online application form</p>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="full_name">Full Name *</Label>
                        <Input
                          id="full_name"
                          {...register('full_name')}
                          placeholder="Enter your full name"
                          className="mt-1"
                          data-testid="input-full-name"
                        />
                        {errors.full_name && (
                          <p className="text-red-500 text-sm mt-1">{errors.full_name.message}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="age">Age *</Label>
                        <Input
                          id="age"
                          type="number"
                          {...register('age', { valueAsNumber: true })}
                          placeholder="18-35"
                          className="mt-1"
                          data-testid="input-age"
                        />
                        {errors.age && (
                          <p className="text-red-500 text-sm mt-1">{errors.age.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          {...register('email')}
                          placeholder="your.email@example.com"
                          className="mt-1"
                          data-testid="input-email"
                        />
                        {errors.email && (
                          <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          {...register('phone')}
                          placeholder="08012345678"
                          className="mt-1"
                          data-testid="input-phone"
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="location">City/Town *</Label>
                        <Input
                          id="location"
                          {...register('location')}
                          placeholder="Enter your city or town"
                          className="mt-1"
                          data-testid="input-location"
                        />
                        {errors.location && (
                          <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>
                        )}
                      </div>
                      <div>
                        <Label>State *</Label>
                        <Select
                          value={watchedValues.state}
                          onValueChange={(value) => setValue('state', value, { shouldValidate: true })}
                        >
                          <SelectTrigger className="mt-1" data-testid="select-state">
                            <SelectValue placeholder="Select your state" />
                          </SelectTrigger>
                          <SelectContent>
                            {nigerianStates.map((state) => (
                              <SelectItem key={state} value={state}>
                                {state}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.state && (
                          <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label>Preferred Skill *</Label>
                      <Select
                        value={watchedValues.skill_interest}
                        onValueChange={(value) => setValue('skill_interest', value, { shouldValidate: true })}
                      >
                        <SelectTrigger className="mt-1" data-testid="select-skill">
                          <SelectValue placeholder="Select your preferred skill" />
                        </SelectTrigger>
                        <SelectContent>
                          {skillOptions.map((skill) => (
                            <SelectItem key={skill.value} value={skill.value}>
                              {skill.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.skill_interest && (
                        <p className="text-red-500 text-sm mt-1">{errors.skill_interest.message}</p>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Documents */}
                {currentStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 2: Submit Required Documents</h2>
                      <p className="text-slate-500 mt-1">Upload your documents (PDF, JPG, PNG accepted)</p>
                    </div>
                    
                    <div className="space-y-6">
                      {/* Birth Certificate */}
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 hover:border-blue-400 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                              <FileText className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">Birth Certificate</p>
                              <p className="text-sm text-slate-500">Required document</p>
                            </div>
                          </div>
                          <div>
                            <input
                              type="file"
                              id="birth_certificate"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload('birth_certificate', e)}
                              className="hidden"
                            />
                            <label htmlFor="birth_certificate" className="cursor-pointer">
                              {uploadedFiles.birth_certificate ? (
                                <span className="flex items-center gap-2 text-green-600">
                                  <CheckCircle className="w-5 h-5" />
                                  {uploadedFiles.birth_certificate.name || uploadedFiles.birth_certificate}
                                </span>
                              ) : (
                                <span className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                  <Upload className="w-4 h-4" />
                                  Upload
                                </span>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Education Certificate */}
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 hover:border-blue-400 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                              <FileCheck className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">Educational Certificate</p>
                              <p className="text-sm text-slate-500">If any (optional)</p>
                            </div>
                          </div>
                          <div>
                            <input
                              type="file"
                              id="education_certificate"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload('education_certificate', e)}
                              className="hidden"
                            />
                            <label htmlFor="education_certificate" className="cursor-pointer">
                              {uploadedFiles.education_certificate ? (
                                <span className="flex items-center gap-2 text-green-600">
                                  <CheckCircle className="w-5 h-5" />
                                  {uploadedFiles.education_certificate.name || uploadedFiles.education_certificate}
                                </span>
                              ) : (
                                <span className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                                  <Upload className="w-4 h-4" />
                                  Upload
                                </span>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Passport Photo */}
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 hover:border-blue-400 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                              <User className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">Passport Photo</p>
                              <p className="text-sm text-slate-500">Recent passport photograph</p>
                            </div>
                          </div>
                          <div>
                            <input
                              type="file"
                              id="passport_photo"
                              accept=".jpg,.jpeg,.png"
                              onChange={(e) => handleFileUpload('passport_photo', e)}
                              className="hidden"
                            />
                            <label htmlFor="passport_photo" className="cursor-pointer">
                              {uploadedFiles.passport_photo ? (
                                <span className="flex items-center gap-2 text-green-600">
                                  <CheckCircle className="w-5 h-5" />
                                  {uploadedFiles.passport_photo.name || uploadedFiles.passport_photo}
                                </span>
                              ) : (
                                <span className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                  <Upload className="w-4 h-4" />
                                  Upload
                                </span>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Video */}
                {currentStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 3: 1-Minute Video</h2>
                      <p className="text-slate-500 mt-1">Tell us why you want to join WINDS</p>
                    </div>
                    
                    <div className="bg-blue-50 rounded-xl p-6 mb-6">
                      <h3 className="font-semibold text-blue-900 mb-3">Video Requirements:</h3>
                      <ul className="text-sm text-blue-700 space-y-2">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          Record a 1-minute video explaining why you want to get the skill
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          Tag <strong>@WINDSEmpowermentInitiative</strong> on all platforms
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          Use hashtags: #WINDSEmpowerment #SkillsForYouth #NigeriaYouth
                        </li>
                      </ul>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6">
                      <h3 className="font-semibold text-slate-900 mb-3">Include in your video:</h3>
                      <ul className="text-sm text-slate-600 space-y-2">
                        <li>• Why you want to join WINDS Empowerment Initiative</li>
                        <li>• What motivates you to learn this skill</li>
                        <li>• Any prior experience (if applicable)</li>
                        <li>• Your goals after completing the training</li>
                      </ul>
                    </div>

                    <div>
                      <Label htmlFor="video_link">Video Link (YouTube, TikTok, Instagram, Google Drive)</Label>
                      <Input
                        id="video_link"
                        {...register('video_link')}
                        placeholder="Paste your video link here..."
                        className="mt-1"
                        data-testid="input-video-link"
                      />
                      <p className="text-sm text-slate-500 mt-2">
                        Upload your video to any platform and paste the public link above
                      </p>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl">
                      <input
                        type="checkbox"
                        id="social_tags"
                        className="w-5 h-5 rounded border-amber-300 text-amber-600"
                        onChange={(e) => setValue('social_tags_confirmed', e.target.checked)}
                      />
                      <label htmlFor="social_tags" className="text-sm text-amber-800">
                        I confirm that I have tagged WINDS Empowerment Initiative and used the hashtags in my video post
                      </label>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Screening Questions */}
                {currentStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 4: Screening Questions</h2>
                      <p className="text-slate-500 mt-1">Answer these questions to assess your competencies</p>
                    </div>
                    
                    <div className="space-y-6">
                      {screeningQuestions.map((q, index) => (
                        <div key={q.id} className="bg-slate-50 rounded-xl p-5">
                          <p className="font-medium text-slate-900 mb-3">
                            {index + 1}. {q.question}
                          </p>
                          <RadioGroup
                            value={watchedValues.screening_answers?.[q.id] || ""}
                            onValueChange={(value) => handleScreeningAnswer(q.id, value)}
                          >
                            <div className="grid sm:grid-cols-2 gap-2">
                              {q.options.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={option}
                                    id={`q${q.id}-opt${optIndex}`}
                                    className="border-slate-300"
                                  />
                                  <Label
                                    htmlFor={`q${q.id}-opt${optIndex}`}
                                    className="text-sm text-slate-600 cursor-pointer"
                                  >
                                    {option}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </RadioGroup>
                        </div>
                      ))}
                    </div>

                    <div className="text-center text-sm text-slate-500">
                      Questions answered: {Object.keys(watchedValues.screening_answers || {}).length} / 10
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Motivation */}
                {currentStep === 5 && (
                  <motion.div
                    key="step5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 5: Your Motivation</h2>
                      <p className="text-slate-500 mt-1">Tell us more about yourself and your goals</p>
                    </div>
                    
                    <div>
                      <Label htmlFor="motivation">Why do you want to join WINDS? *</Label>
                      <Textarea
                        id="motivation"
                        {...register('motivation')}
                        placeholder="Share your story, what motivates you, your goals, and how this program will help you achieve your dreams..."
                        className="mt-1 min-h-[200px]"
                        data-testid="input-motivation"
                      />
                      {errors.motivation && (
                        <p className="text-red-500 text-sm mt-1">{errors.motivation.message}</p>
                      )}
                      <p className="text-slate-500 text-sm mt-2">
                        Minimum 50 characters. Current: {watchedValues.motivation?.length || 0}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Step 6: Review & Submit */}
                {currentStep === 6 && (
                  <motion.div
                    key="step6"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Step 6: Review & Submit</h2>
                      <p className="text-slate-500 mt-1">Please review your application before submitting</p>
                    </div>
                    
                    <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                      <h3 className="font-semibold text-slate-900">Application Summary</h3>
                      <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500">Full Name</p>
                          <p className="font-medium">{watchedValues.full_name}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Age</p>
                          <p className="font-medium">{watchedValues.age}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Email</p>
                          <p className="font-medium">{watchedValues.email}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Phone</p>
                          <p className="font-medium">{watchedValues.phone}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Location</p>
                          <p className="font-medium">{watchedValues.location}, {watchedValues.state}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Preferred Skill</p>
                          <p className="font-medium capitalize">{watchedValues.skill_interest?.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-slate-500">Documents Uploaded</p>
                        <p className="font-medium">
                          {[uploadedFiles.birth_certificate, uploadedFiles.education_certificate, uploadedFiles.passport_photo].filter(Boolean).length} of 3
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Screening Questions</p>
                        <p className="font-medium">{Object.keys(watchedValues.screening_answers || {}).length} of 10 answered</p>
                      </div>
                    </div>

                    <div className="bg-blue-50 rounded-xl p-6">
                      <h3 className="font-semibold text-blue-900 mb-3">What happens next?</h3>
                      <ul className="text-sm text-blue-700 space-y-2">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          You'll receive a confirmation email
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          Check your email/messages regularly for interview updates
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          Follow WINDS on Instagram, TikTok, and Facebook for updates
                        </li>
                      </ul>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="terms"
                        className="w-5 h-5 rounded border-slate-300 text-blue-600"
                        onChange={(e) => setValue('terms_accepted', e.target.checked)}
                      />
                      <label htmlFor="terms" className="text-sm text-slate-600">
                        I confirm that all information provided is accurate and I agree to the program terms
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-10 pt-6 border-t">
                {currentStep > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="flex items-center gap-2"
                    data-testid="btn-prev-step"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </Button>
                ) : (
                  <div />
                )}

                {currentStep < 6 ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                    data-testid="btn-next-step"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting || !watchedValues.terms_accepted}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                    data-testid="btn-submit-application"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Application
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>

          {/* Social Media CTA */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 mb-4">Follow WINDS for updates</p>
            <div className="flex justify-center gap-4">
              <a href="https://instagram.com/windsempowerment" target="_blank" rel="noopener noreferrer"
                 className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://facebook.com/windsempowerment" target="_blank" rel="noopener noreferrer"
                 className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://tiktok.com/@windsempowerment" target="_blank" rel="noopener noreferrer"
                 className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                <Video className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
