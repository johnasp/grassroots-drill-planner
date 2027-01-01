"use client";

import { useEffect, useState } from "react";
import { Drill, Session } from "@/lib/types";
import { getDrills, generateSession, getUniqueTags, displayDrillDetail } from "@/lib/drills";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  RotateCcw, 
  FileDown, 
  Save, 
  Maximize2, 
  Minimize2,
  Play,
  Info,
  ChevronRight,
  Sparkles,
  Image as ImageIcon,
  Heart
} from "lucide-react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { SessionPDF } from "@/components/SessionPDF";
import { DrillVideoPlayer } from "@/components/DrillVideoPlayer";
import { useFavorites } from "@/hooks/useFavorites";
import { getVideoUrl } from "@/lib/video";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AutoBuilder() {
  const [allDrills, setAllDrills] = useState<Drill[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [playerCount, setPlayerCount] = useState(12);
  const [numDrills, setNumDrills] = useState(3);
  const [session, setSession] = useState<Drill[]>([]);
  const [generationAttempted, setGenerationAttempted] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [focusMode, setFocusMode] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [viewingDrill, setViewingDrill] = useState<Drill | null>(null);
  const { toggleFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    setIsMounted(true);
    getDrills().then((data) => {
      setAllDrills(data);
      setTags(getUniqueTags(data));
    });
  }, []);

  const handleGenerate = () => {
    const drills = generateSession(allDrills, playerCount, numDrills, selectedTags);
    setSession(drills);
    setGenerationAttempted(true);
    setSessionTitle(`Session - ${new Date().toLocaleDateString()} - ${playerCount} Players`);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag].slice(-2)
    );
  };

  const handleSave = () => {
    const savedSessions = JSON.parse(localStorage.getItem("football-sessions") || "[]");
    const newSession: Session = {
      id: Date.now().toString(),
      title: sessionTitle || "Untitled Session",
      date: new Date().toISOString(),
      drills: session,
      playerCount
    };
    localStorage.setItem("football-sessions", JSON.stringify([...savedSessions, newSession]));
    toast.success("Session saved!", {
      description: "You can find this plan in My Sessions."
    });
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto pb-20">
      <section className="bg-card p-10 rounded-[2rem] border-2 shadow-xl shadow-primary/5 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
          <Sparkles className="w-64 h-64" />
        </div>
        
        <div className="space-y-3 relative z-10">
          <h2 className="text-4xl font-black tracking-tight text-foreground">Auto Session Builder</h2>
          <p className="text-lg text-muted-foreground font-medium">Select your criteria and let us build the perfect session for you.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
          <div className="space-y-4">
            <Label className="text-sm uppercase font-bold tracking-widest text-primary/60 ml-1">Number of Players</Label>
            <div className="flex items-center gap-4 bg-muted/30 p-2 rounded-2xl border-2 border-transparent focus-within:border-primary/20 transition-all">
               <Input 
                type="number" 
                value={playerCount} 
                onChange={(e) => setPlayerCount(parseInt(e.target.value))}
                min={1} max={30}
                className="text-2xl font-black h-14 w-24 bg-background border-none shadow-sm text-center rounded-xl"
              />
              <span className="text-muted-foreground font-bold">Players on the pitch</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Label className="text-sm uppercase font-bold tracking-widest text-primary/60 ml-1">Session Length (Drills)</Label>
            <div className="flex gap-2 bg-muted/30 p-2 rounded-2xl">
              {[1, 2, 3, 4, 5].map(n => (
                <Button 
                  key={n} 
                  variant={numDrills === n ? "default" : "ghost"}
                  onClick={() => setNumDrills(n)}
                  className={`flex-1 h-14 text-xl font-bold rounded-xl transition-all ${numDrills === n ? "shadow-lg shadow-primary/20 scale-105" : "hover:bg-background/50"}`}
                >
                  {n}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 relative z-10">
          <Label className="text-sm uppercase font-bold tracking-widest text-primary/60 ml-1">Target Themes (Select up to 2)</Label>
          <div className="flex flex-wrap gap-2.5 p-6 border-2 border-dashed rounded-[1.5rem] bg-muted/10">
            {tags.map(tag => (
              <Badge 
                key={tag}
                variant={selectedTags.includes(tag) ? "default" : "secondary"}
                className={`cursor-pointer transition-all px-4 py-2 text-sm font-bold rounded-full ${selectedTags.includes(tag) ? "scale-105 shadow-md" : "hover:bg-muted-foreground/10 opacity-70 hover:opacity-100"}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <Button onClick={handleGenerate} size="lg" className="w-full h-16 text-2xl font-black rounded-2xl shadow-2xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all">
          Generate Session Plan
        </Button>
      </section>

      {generationAttempted && session.length < numDrills && (
        <div role="status" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-bold">
            {session.length === 0
              ? "No drills found for " + playerCount + " players with the selected themes."
              : "Only " + session.length + " of " + numDrills + " requested drills matched " + playerCount + " players and the selected themes."}
          </p>
          <p className="mt-1 text-muted-foreground">
            We have not filled the session with drills for the wrong number of players. Try removing a theme or choosing a different player count.
          </p>
        </div>
      )}

      {session.length > 0 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between border-b pb-6">
            <div className="flex-1 space-y-1 w-full">
              <Label className="text-xs uppercase font-bold text-muted-foreground ml-1">Session Title</Label>
              <Input 
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Name your session..."
                className="text-3xl font-extrabold bg-transparent border-none focus-visible:ring-0 p-0 h-auto w-full placeholder:opacity-20"
              />
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <Button variant="default" className="flex-1 md:flex-none h-11" onClick={handleSave}>
                <Save className="w-4 h-4 mr-2"/>Save Plan
              </Button>
              
              {isMounted && (
                <PDFDownloadLink 
                  document={<SessionPDF session={{
                    id: "tmp",
                    title: sessionTitle,
                    date: new Date().toISOString(),
                    drills: session,
                    playerCount
                  }} />} 
                  fileName={`${sessionTitle || 'session'}.pdf`}
                >
                  {({ loading }) => (
                    <Button variant="outline" className="flex-1 md:flex-none h-11" disabled={loading}>
                      <FileDown className="w-4 h-4 mr-2"/>
                      {loading ? "..." : "Export"}
                    </Button>
                  )}
                </PDFDownloadLink>
              )}

              <Button variant="ghost" className="h-11" onClick={() => { setSession([]); setGenerationAttempted(false); }}>
                <RotateCcw className="w-4 h-4 mr-2"/>Reset
              </Button>
            </div>
          </div>

          <div className="space-y-8">
            {session.map((drill, index) => (
              <Card key={drill.drill_id} className={`overflow-hidden border-2 ${focusMode !== null && focusMode !== index ? "hidden" : "block"}`}>
                <CardHeader className="flex flex-row items-center justify-between bg-muted/30 border-b p-4">
                  <CardTitle className="text-xl flex items-center gap-3">
                    <span className="bg-primary text-primary-foreground w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shadow-sm">{index + 1}</span>
                    {drill.title}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => toggleFavorite(drill.drill_id, drill.title)}
                      className={isFavorite(drill.drill_id) ? "text-red-500 fill-red-500 hover:text-red-600 hover:bg-red-50" : "text-muted-foreground hover:text-red-500 hover:bg-red-50"}
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setFocusMode(focusMode === index ? null : index)}>
                      {focusMode === index ? <Minimize2 className="w-4 h-4"/> : <Maximize2 className="w-4 h-4"/>}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid md:grid-cols-5 gap-0">
                    <div 
                      className="md:col-span-2 aspect-video md:aspect-auto bg-black relative group cursor-pointer"
                      onClick={() => setViewingDrill(drill)}
                    >
                      {drill.thumbnail_path ? (
                        <img 
                          src={drill.thumbnail_path} 
                          alt="" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-12 h-12 text-muted-foreground/20" />
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform">
                          <Play className="w-8 h-8 text-white fill-white ml-1" />
                        </div>
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                        {drill.drill_tags.slice(0, 2).map(tag => (
                          <Badge key={tag} className="bg-black/60 backdrop-blur-md border-none text-[10px]">{tag}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-3 p-6 space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground">Players</span>
                          <p className="font-semibold">{displayDrillDetail(drill.number_of_players)}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground">Pitch</span>
                          <p className="font-semibold">{displayDrillDetail(drill.pitch_size)}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <h4 className="font-bold text-sm flex items-center gap-2">
                            <Info className="w-4 h-4 text-primary" /> Setup & Instructions
                          </h4>
                          <div className="text-muted-foreground leading-relaxed space-y-2 mt-2">
                            {(drill.instructions_setup ?? "").split('\n').map(l => l.trim()).filter(l => l.length > 0).map((line, i) => (
                              <div key={i} className="flex gap-3 items-start text-sm">
                                <span className="text-primary/40 font-bold mt-0.5">{i + 1}</span>
                                <span className="flex-1">{line.replace(/^[•\-\*]\s*/, '').trim()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <Button variant="link" className="p-0 h-auto text-primary text-sm font-bold" onClick={() => setViewingDrill(drill)}>
                          View Full Details <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Reusable Drill Detail Modal */}
      <Dialog open={!!viewingDrill} onOpenChange={(open) => !open && setViewingDrill(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
          {viewingDrill && (
            <>
              <div className="aspect-video">
                <DrillVideoPlayer 
                  src={getVideoUrl(viewingDrill.video_file_path)}
                  autoPlay
                />
              </div>
              <div className="p-8 space-y-8">
                <div className="flex justify-between items-start gap-6">
                  <div className="space-y-4 flex-1">
                    <div className="space-y-2">
                      <div className="flex items-center gap-4">
                        <DialogTitle className="text-3xl font-extrabold flex-1">{viewingDrill.title}</DialogTitle>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => toggleFavorite(viewingDrill.drill_id, viewingDrill.title)}
                          className={isFavorite(viewingDrill.drill_id) ? "text-red-500 fill-red-500 hover:text-red-600 hover:bg-red-50" : "text-muted-foreground hover:text-red-500 hover:bg-red-50"}
                        >
                          <Heart className="w-6 h-6" />
                        </Button>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {viewingDrill.drill_tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="px-3 py-1">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex gap-8 pt-4 border-t">
                      <div className="space-y-1">
                        <h5 className="text-[10px] font-bold uppercase text-muted-foreground">Players</h5>
                        <p className="text-lg font-bold">{displayDrillDetail(viewingDrill.number_of_players)}</p>
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-[10px] font-bold uppercase text-muted-foreground">Pitch Size</h5>
                        <p className="text-lg font-bold">{displayDrillDetail(viewingDrill.pitch_size)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <h4 className="font-bold text-xl flex items-center gap-2 border-b pb-2">
                      <Info className="w-5 h-5 text-primary" /> Instructions & Setup
                    </h4>
                    <div className="text-muted-foreground leading-relaxed space-y-3 mt-2">
                       {(viewingDrill.instructions_setup ?? "").split('\n').map(l => l.trim()).filter(l => l.length > 0).map((line, i) => (
                        <div key={i} className="flex gap-3 items-start text-sm">
                          <span className="text-primary/40 font-bold mt-0.5">{i + 1}</span>
                          <span className="flex-1">{line.replace(/^[•\-\*]\s*/, '').trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-xl flex items-center gap-2 border-b pb-2">
                      <Play className="w-5 h-5 text-primary" /> Coaching Notes
                    </h4>
                    <div className="text-muted-foreground leading-relaxed space-y-3 mt-2">
                       {(viewingDrill.coaching_notes ?? "").split(/[\n•]/).map(l => l.trim()).filter(l => l.length > 0).map((note, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <span className="text-primary font-black mt-0.5">•</span>
                          <span className="flex-1">{note}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {(viewingDrill.progression_one || viewingDrill.progression_two) && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-xl flex items-center gap-2 border-b pb-2">
                        <ChevronRight className="w-5 h-5 text-primary" /> Progressions
                      </h4>
                      <div className="space-y-3 mt-2">
                        {viewingDrill.progression_one && viewingDrill.progression_one !== "​" && (
                          <div className="flex gap-3 items-start text-sm italic leading-relaxed text-muted-foreground">
                            <span className="text-primary/60 font-bold not-italic">1.</span>
                            <p className="flex-1">{viewingDrill.progression_one}</p>
                          </div>
                        )}
                        {viewingDrill.progression_two && viewingDrill.progression_two !== "​" && (
                          <div className="flex gap-3 items-start text-sm italic leading-relaxed text-muted-foreground">
                            <span className="text-primary/60 font-bold not-italic">2.</span>
                            <p className="flex-1">{viewingDrill.progression_two}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
