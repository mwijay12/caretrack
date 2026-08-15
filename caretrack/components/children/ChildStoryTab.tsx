"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  BookOpen,
  Sparkles,
  HeartHandshake,
  Pencil,
  Save,
  X,
  Compass,
  Quote,
  Loader2,
} from "lucide-react";
import { Child } from "@/types";
import { updateChild } from "@/lib/firebase/children";
import { toast } from "sonner";
import { useRole } from "@/hooks/useRole";

interface ChildStoryTabProps {
  child: Child;
  onChildUpdated?: (child: Child) => void;
}

export default function ChildStoryTab({
  child,
  onChildUpdated,
}: ChildStoryTabProps) {
  const { can } = useRole();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [birthPlace, setBirthPlace] = useState(child.birthPlace || "");
  const [familyBackground, setFamilyBackground] = useState(
    child.familyBackground || child.notes || ""
  );
  const [lifeStory, setLifeStory] = useState(child.lifeStory || "");

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedData = {
        birthPlace: birthPlace.trim(),
        familyBackground: familyBackground.trim(),
        lifeStory: lifeStory.trim(),
      };
      await updateChild(child.id, updatedData);

      const updatedChild: Child = {
        ...child,
        ...updatedData,
        updatedAt: new Date().toISOString(),
      };

      toast.success("Child life story has been saved successfully.");
      setIsEditing(false);
      if (onChildUpdated) {
        onChildUpdated(updatedChild);
      }
    } catch (err) {
      toast.error("Failed to update child story. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setBirthPlace(child.birthPlace || "");
    setFamilyBackground(child.familyBackground || child.notes || "");
    setLifeStory(child.lifeStory || "");
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-teal-500/10 border border-amber-200/70 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">
                Child Life Story & Background
              </h2>
              <Badge className="bg-amber-100 text-amber-800 border-amber-300 text-xs">
                Hadithi ya Mtoto
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Structured narrative of {child.name}&apos;s origins, family journey, and personal life milestones
            </p>
          </div>
        </div>

        {can("children:edit") && !isEditing && (
          <Button
            size="sm"
            onClick={() => setIsEditing(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white shadow-sm shrink-0"
          >
            <Pencil className="w-4 h-4 mr-1.5" />
            Edit Story
          </Button>
        )}
      </div>

      {isEditing ? (
        /* Edit Mode */
        <Card className="border shadow-sm">
          <CardHeader className="pb-3 border-b bg-amber-50/50">
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Pencil className="w-4 h-4 text-amber-600" />
              Edit {child.name}&apos;s Story & Background
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-500" />
                Where was the child born? (Alizaliwa Wapi)
              </Label>
              <Input
                placeholder="e.g. Amana Hospital, Ilala, Dar es Salaam / Mbeya Rural"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                className="h-10"
                disabled={saving}
              />
              <p className="text-xs text-muted-foreground">
                Enter hospital, village, ward, district, or region of birth.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-brand-600" />
                Family & Admission Background (Historia ya Familia na Asili)
              </Label>
              <Textarea
                placeholder="Describe family background, parents/guardians, socio-economic origin, circumstances leading to center admission..."
                rows={4}
                value={familyBackground}
                onChange={(e) => setFamilyBackground(e.target.value)}
                className="resize-none"
                disabled={saving}
              />
              <p className="text-xs text-muted-foreground">
                Detailed notes on family situation, relatives, clan, and how the child joined the center.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Structured Life Story & Aspirations (Hadithi ya Maisha na Ndoto)
              </Label>
              <Textarea
                placeholder="Narrate the child's life journey, strengths, talents, personality, favorite activities, and dreams for the future..."
                rows={6}
                value={lifeStory}
                onChange={(e) => setLifeStory(e.target.value)}
                className="resize-none"
                disabled={saving}
              />
              <p className="text-xs text-muted-foreground">
                A rich, structured narrative reflecting the child&apos;s individuality, passions, and developmental milestones.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={saving}
              >
                <X className="w-4 h-4 mr-1.5" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="bg-amber-600 hover:bg-amber-700 text-white min-w-[130px]"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1.5" />
                    Save Story
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* View Mode */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column — Birthplace & Origin Badge */}
          <div className="space-y-6">
            <Card className="border shadow-sm bg-gradient-to-br from-white to-amber-50/30">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  Birthplace & Origin (Alizaliwa Wapi)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="p-3.5 bg-white rounded-xl border border-amber-100 shadow-sm space-y-1">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" /> Place of Birth
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {child.birthPlace || "Not recorded yet"}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-muted-foreground pt-1">
                  <div className="flex justify-between border-b pb-2">
                    <span>Child Full Name:</span>
                    <span className="font-semibold text-gray-800">{child.name}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span>Gender:</span>
                    <span className="font-semibold text-gray-800 capitalize">{child.gender}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span>Date of Birth:</span>
                    <span className="font-semibold text-gray-800">{child.dob || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Admission Date:</span>
                    <span className="font-semibold text-gray-800">{child.admissionDate || "—"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Inspiration Card */}
            <Card className="border border-brand-200 bg-brand-50/40 p-5 rounded-2xl shadow-sm">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-brand-900">
                    Every child has a story of courage
                  </p>
                  <p className="text-xs text-brand-700 leading-relaxed">
                    Recording comprehensive life stories helps social workers, psychologists, and foster guardians understand each child&apos;s identity and emotional journey.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column — Full Background & Life Story Narration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Family & Admission Background */}
            <Card className="border shadow-sm">
              <CardHeader className="pb-3 border-b bg-gray-50/60">
                <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-brand-600" />
                  Family & Admission Background (Historia ya Familia na Asili)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {child.familyBackground || child.notes ? (
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {child.familyBackground || child.notes}
                  </p>
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm space-y-2">
                    <p>No family background recorded yet.</p>
                    {can("children:edit") && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                        className="text-xs"
                      >
                        Add Background Notes
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Structured Life Story & Aspirations */}
            <Card className="border shadow-sm border-l-4 border-l-amber-500">
              <CardHeader className="pb-3 border-b bg-gradient-to-r from-amber-50/60 to-white">
                <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Life Journey, Talents & Aspirations (Hadithi ya Maisha na Ndoto)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {child.lifeStory ? (
                  <div className="space-y-4">
                    <div className="relative pl-6 border-l-2 border-amber-300 italic text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                      <Quote className="w-4 h-4 text-amber-400 absolute -left-2 -top-2 bg-white" />
                      {child.lifeStory}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm space-y-2">
                    <Sparkles className="w-8 h-8 text-amber-400 mx-auto opacity-70" />
                    <p>No life story narration recorded yet for {child.name}.</p>
                    {can("children:edit") && (
                      <Button
                        size="sm"
                        onClick={() => setIsEditing(true)}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs mt-2"
                      >
                        Write {child.name}&apos;s Story
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
