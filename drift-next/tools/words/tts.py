import sys, json, re, time, os
import numpy as np, onnxruntime as ort, espeakng_loader, phonemizer
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_data_path(espeakng_loader.get_data_path()); EspeakWrapper.set_library(espeakng_loader.get_library_path())
R='/tmp/tts/'
VOCAB=json.load(open(R+'ko/kokoro_onnx/config.json'))['vocab']
S=ort.InferenceSession(R+'k/kokoro.onnx')
# espeak's marks to those the model was trained on
E2M=[('a^ɪ','I'),('a^ʊ','W'),('d^ʒ','ʤ'),('e^ɪ','A'),('t^ʃ','ʧ'),('ɔ^ɪ','Y'),('ə^l','ᵊl'),('ʲ',''),('ɚ','əɹ'),('r','ɹ'),('x','k'),('ç','k'),('ɐ','ə'),('ɬ','l'),('\u0303',''),('\u0329','')]
def phon(text,gb):
    p=phonemizer.phonemize(text.replace("’","'"),'en-gb' if gb else 'en-us',preserve_punctuation=True,with_stress=True,tie='^').strip()
    for a,b in E2M: p=p.replace(a,b)
    if gb: p=p.replace('e^ə','ɛː').replace('iə','ɪə').replace('ə^ʊ','Q')
    else: p=p.replace('o^ʊ','O').replace('ɜːɹ','ɜɹ').replace('ɜː','ɜɹ').replace('ɪə','iə').replace('ː','')
    return ''.join(c for c in p.replace('^','') if c in VOCAB)
def style(mix):
    return sum(w*np.fromfile(R+f'kj/package/voices/{v}.bin',np.float32).reshape(-1,256) for v,w in mix)
def speak(text,mix,speed=1.0,phonemes=None):
    gb=mix[0][0][0]=='b'; p=phonemes or phon(text,gb); ids=[VOCAB[c] for c in p]
    st=style(mix)[min(len(ids)-1,509)][None]
    a=S.run(None,{'input_ids':np.array([[0,*ids,0]],np.int64),'style':st.astype(np.float32),'speed':np.array([speed],np.float32)})[0].ravel()
    return a.astype(np.float64),p
