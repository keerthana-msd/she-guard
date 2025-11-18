# Test Fake Call Ringtone Feature

## Quick Test Steps

### 1. Start the Application
```bash
cd frontend
npm start
```

### 2. Navigate to Fake Call
- Open browser at http://localhost:3000
- Login to your account
- Click on "Fake Call" from dashboard

### 3. Test Default Ringtones

#### Test 1: Default Ring
1. Click Settings icon (gear)
2. Select "Default Ring"
3. Click "Start Fake Call"
4. ✅ Should hear ringing sound for 5 seconds
5. ✅ Avatar should pulse/animate
6. ✅ Should show "Ringing..." text
7. ✅ After 5 seconds, ringtone stops and call timer starts

#### Test 2: Classic Ring
1. Open Settings
2. Select "Classic Ring"
3. Start call
4. ✅ Different ringtone pattern should play

#### Test 3: Melody
1. Open Settings
2. Select "Melody"
3. Start call
4. ✅ Musical melodic pattern should play

#### Test 4: Modern Ring
1. Open Settings
2. Select "Modern Ring"
3. Start call
4. ✅ Modern beep pattern should play

### 4. Test Custom Ringtone Upload

#### Test 5: Upload Custom Audio
1. Click Settings
2. Select "Custom Ringtone"
3. Click "Upload" button
4. Choose an audio file (MP3/WAV/etc)
5. ✅ Should see "✓ Custom ringtone uploaded"
6. Start call
7. ✅ Your uploaded audio should play

### 5. Test Call Controls

#### Test 6: End Call During Ringing
1. Start fake call
2. While ringing, click red phone button
3. ✅ Ringtone should stop immediately
4. ✅ Should return to preview screen

#### Test 7: End Call During Active Call
1. Start fake call
2. Wait for auto-answer (5 seconds)
3. Click red phone button
4. ✅ Call should end
5. ✅ Should return to preview screen

### 6. Test Delay Feature

#### Test 8: Delayed Call with Ringtone
1. Open Settings
2. Set delay to 10 seconds
3. Click "Start Call in 10s"
4. Wait 10 seconds
5. ✅ After delay, ringtone should start
6. ✅ Should ring for 5 seconds
7. ✅ Then auto-answer

### 7. Test Audio Element

#### Test 9: Check Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Start fake call
4. ✅ Should NOT see audio errors
5. ✅ No ringtone-related warnings

### 8. Visual Tests

#### Test 10: Ringing Animation
1. Start fake call
2. During ringing phase:
   - ✅ Avatar should pulse/scale
   - ✅ Orange glow effect visible
   - ✅ "Ringing..." text fades in/out
   - ✅ Status shows "Incoming call..."

#### Test 11: Active Call Display
1. Wait for auto-answer
2. During active call:
   - ✅ Avatar stops pulsing
   - ✅ Shows call timer (00:00, 00:01, etc.)
   - ✅ Status shows "In call"
   - ✅ Timer counts up

### 9. Browser Tests

#### Test 12: Different Browsers
- ✅ Chrome: Should work perfectly
- ✅ Firefox: Should work perfectly
- ✅ Edge: Should work perfectly
- ✅ Safari: Should work (may need user interaction first)

### 10. Edge Cases

#### Test 13: No Audio Permission
1. If browser blocks audio
2. ✅ Check console for error message
3. ✅ Should gracefully handle (not crash)

#### Test 14: Invalid File Upload
1. Try uploading a non-audio file (e.g., .txt, .jpg)
2. ✅ Should show alert "Please select a valid audio file"
3. ✅ Should NOT crash

#### Test 15: Ringtone During Navigation
1. Start fake call
2. While ringing, click back arrow
3. ✅ Ringtone should stop
4. ✅ No audio playing in background

## Expected Results Summary

### ✅ Working Features:
- [x] Default ringtones play
- [x] Custom ringtone upload works
- [x] Ringtone loops during ringing
- [x] 5-second ring before auto-answer
- [x] Audio stops on call end
- [x] Visual pulsing animation
- [x] "Ringing..." status text
- [x] Smooth transition to active call
- [x] Call timer works
- [x] Delay feature works
- [x] File validation works
- [x] Clean audio cleanup

### 🎵 Audio Quality:
- Generated ringtones should be clear
- No crackling or distortion
- Reasonable volume level
- Clean loop (no gaps)

### 🎨 Visual Quality:
- Smooth animations
- No layout shifts
- Responsive design
- Clean UI

## Troubleshooting

### Issue: No Sound
**Solutions:**
1. Check device volume
2. Check browser volume/mute status
3. Click anywhere on page first (browser autoplay policy)
4. Check browser console for errors

### Issue: Custom Ringtone Won't Upload
**Solutions:**
1. Ensure file is audio format
2. Try smaller file size
3. Convert to MP3
4. Try different browser

### Issue: Ringtone Doesn't Loop
**Solutions:**
1. Check browser console
2. Refresh page
3. Try different ringtone

### Issue: Animation Stuttering
**Solutions:**
1. Close other browser tabs
2. Check CPU usage
3. Try different browser

## Performance Checks

### Memory Usage:
- ✅ Should NOT increase significantly over time
- ✅ Audio URLs properly cleaned up
- ✅ No memory leaks

### CPU Usage:
- ✅ Minimal CPU during idle
- ✅ Moderate during animation
- ✅ Returns to normal after call end

## Success Criteria

All tests should pass with:
- ✅ No console errors
- ✅ Smooth animations
- ✅ Clear audio playback
- ✅ Responsive controls
- ✅ Clean start/stop
- ✅ No memory leaks

## Report Issues

If you find any issues:
1. Note which test failed
2. Check browser console
3. Screenshot the error
4. Note browser/OS version
5. Report with reproduction steps

---

## Quick Verification Checklist

- [ ] Ringtones play correctly
- [ ] Custom upload works
- [ ] Audio stops on end
- [ ] Animations are smooth
- [ ] No console errors
- [ ] Works on mobile
- [ ] Delay feature works
- [ ] All 4 default ringtones work
- [ ] File validation works
- [ ] Visual feedback works

**If all checked: ✅ Feature is working perfectly!**
