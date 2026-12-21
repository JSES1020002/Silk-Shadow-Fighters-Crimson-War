(() => {
  let context=null;
  let master=null;
  let enabled=true;
  let running=false;
  let chordTimer=0;
  let melodyTimer=0;
  let chordIndex=0;
  let noteIndex=0;
  let volume=.36;

  const chords=[
    [220,261.63,329.63,392],
    [196,246.94,293.66,392],
    [174.61,220,261.63,349.23],
    [196,246.94,293.66,369.99]
  ];

  function updateButtons(){
    document.querySelectorAll('.music-toggle').forEach(button=>{
      button.textContent=enabled?(running?'♫ 音樂：播放中':'♫ 音樂：待播放'):'♫ 音樂：關閉';
      button.setAttribute('aria-pressed',String(enabled));
    });
    document.querySelectorAll('.music-volume').forEach(slider=>{slider.value=String(Math.round(volume*100));});
    document.querySelectorAll('.volume-value').forEach(output=>{output.textContent=`${Math.round(volume*100)}%`;});
  }

  function setVolume(value){
    volume=Math.max(0,Math.min(1,Number(value)/100));
    if(master&&context&&enabled)master.gain.setTargetAtTime(.48*volume,context.currentTime,.12);
    updateButtons();
  }

  function playNote(frequency,start,duration,volume,wave='sine'){
    const oscillator=context.createOscillator();
    const voice=context.createGain();
    const filter=context.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=wave==='triangle'?1050:1450;
    oscillator.type=wave;
    oscillator.frequency.setValueAtTime(frequency,start);
    voice.gain.setValueAtTime(.0001,start);
    voice.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+Math.min(1.8,duration*.3));
    voice.gain.setValueAtTime(Math.max(.0002,volume),start+duration*.68);
    voice.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(filter);
    filter.connect(voice);
    voice.connect(master);
    oscillator.start(start);
    oscillator.stop(start+duration+.05);
  }

  function playChord(){
    if(!running||!context)return;
    const notes=chords[chordIndex%chords.length];
    const now=context.currentTime;
    notes.forEach((note,index)=>{
      playNote(note,now+index*.17,8.8,.012);
      if(index<3)playNote(note*2,now+index*.17,7.4,.0035);
    });
    chordIndex++;
  }

  function playMelody(){
    if(!running||!context)return;
    const chord=chords[Math.floor(chordIndex/2)%chords.length];
    const note=chord[(noteIndex*3+1)%chord.length]*2;
    const time=context.currentTime;
    playNote(note,time,3.8,.009,'sine');
    noteIndex++;
  }

  function playHit(strength=1){
    if(!enabled||!context||!master)return;
    const now=context.currentTime;
    const intensity=Math.max(.65,Math.min(1.6,Number(strength)||1));
    const impact=context.createOscillator();
    const impactGain=context.createGain();
    impact.type='triangle';
    impact.frequency.setValueAtTime(190*intensity,now);
    impact.frequency.exponentialRampToValueAtTime(58,now+.14);
    impactGain.gain.setValueAtTime(.0001,now);
    impactGain.gain.exponentialRampToValueAtTime(.2*intensity,now+.005);
    impactGain.gain.exponentialRampToValueAtTime(.0001,now+.16);
    impact.connect(impactGain);
    impactGain.connect(master);
    impact.start(now);
    impact.stop(now+.18);

    const click=context.createOscillator();
    const clickGain=context.createGain();
    click.type='sine';
    click.frequency.setValueAtTime(760,now);
    click.frequency.exponentialRampToValueAtTime(320,now+.045);
    clickGain.gain.setValueAtTime(.0001,now);
    clickGain.gain.exponentialRampToValueAtTime(.04*intensity,now+.003);
    clickGain.gain.exponentialRampToValueAtTime(.0001,now+.055);
    click.connect(clickGain);
    clickGain.connect(master);
    click.start(now);
    click.stop(now+.06);
  }

  function start(){
    if(!enabled)return;
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    if(!context){
      context=new AudioContextClass();
      master=context.createGain();
      master.gain.value=.48*volume;
      const dry=context.createGain();
      dry.gain.value=.78;
      const delay=context.createDelay(1);
      delay.delayTime.value=.42;
      const feedback=context.createGain();
      feedback.gain.value=.2;
      const echo=context.createGain();
      echo.gain.value=.17;
      master.connect(dry);
      dry.connect(context.destination);
      master.connect(delay);
      delay.connect(echo);
      echo.connect(context.destination);
      delay.connect(feedback);
      feedback.connect(delay);
    }
    if(running){context.resume();return;}
    master.gain.setTargetAtTime(.48*volume,context.currentTime,.2);
    context.resume();
    running=true;
    playChord();
    playMelody();
    chordTimer=window.setInterval(playChord,8500);
    melodyTimer=window.setInterval(playMelody,2600);
    updateButtons();
  }

  function stop(){
    enabled=false;
    if(running&&master&&context){
      master.gain.setTargetAtTime(0,context.currentTime,.25);
      window.clearInterval(chordTimer);
      window.clearInterval(melodyTimer);
      running=false;
    }
    updateButtons();
  }

  function toggle(){
    if(enabled){stop();return;}
    enabled=true;
    if(master&&context)master.gain.setTargetAtTime(.48*volume,context.currentTime,.35);
    start();
    updateButtons();
  }

  document.querySelectorAll('.music-toggle').forEach(button=>button.addEventListener('click',toggle));
  document.querySelectorAll('.music-volume').forEach(slider=>slider.addEventListener('input',()=>setVolume(slider.value)));
  window.addEventListener('keydown',event=>{
    if(event.key.toLowerCase()==='m'&&!event.repeat)toggle();
  });
  window.ambientMusic={
    start,
    stop,
    toggle,
    setVolume,
    playHit,
    isEnabled:()=>enabled,
    isPlaying:()=>Boolean(running&&context&&context.state==='running'),
    getVolume:()=>Math.round(volume*100)
  };
  updateButtons();
})();
