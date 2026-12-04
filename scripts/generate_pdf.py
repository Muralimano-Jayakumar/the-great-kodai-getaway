#!/usr/bin/env python3
import json, subprocess, os
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'documents','kodai-trip-guide.pdf')
node="const fs=require('fs'),vm=require('vm');let s={window:{}};vm.runInNewContext(fs.readFileSync('data.js','utf8'),s);process.stdout.write(JSON.stringify(s.window.KODAI_DATA));"
D=json.loads(subprocess.check_output(['node','-e',node],cwd=ROOT,text=True))
INK=HexColor('#173B35'); ACC=HexColor('#DB704D'); CREAM=HexColor('#F4EFE3'); SAGE=HexColor('#91AD8D'); SKY=HexColor('#94C5D8'); MUTED=HexColor('#64776F')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Hero',fontName='Helvetica-Bold',fontSize=35,leading=34,textColor=INK,spaceAfter=12))
styles.add(ParagraphStyle(name='CoverHero',fontName='Helvetica-Bold',fontSize=35,leading=34,textColor=colors.white,spaceAfter=12,alignment=TA_CENTER))
styles.add(ParagraphStyle(name='H1x',fontName='Helvetica-Bold',fontSize=24,leading=27,textColor=INK,spaceBefore=10,spaceAfter=12))
styles.add(ParagraphStyle(name='H2x',fontName='Helvetica-Bold',fontSize=15,leading=18,textColor=ACC,spaceBefore=8,spaceAfter=6))
styles.add(ParagraphStyle(name='Bodyx',fontName='Helvetica',fontSize=9.5,leading=14,textColor=INK,spaceAfter=7))
styles.add(ParagraphStyle(name='Smallx',fontName='Helvetica',fontSize=7.5,leading=10,textColor=MUTED,spaceAfter=4))
styles.add(ParagraphStyle(name='Labelx',fontName='Helvetica-Bold',fontSize=7.2,leading=9,textColor=ACC,spaceAfter=4,spaceBefore=6))
styles.add(ParagraphStyle(name='CoverSmall',fontName='Helvetica-Bold',fontSize=10,leading=14,textColor=colors.white,alignment=TA_CENTER))

def footer(c,doc):
    c.saveState(); c.setStrokeColor(HexColor('#D8D1C4')); c.line(18*mm,14*mm,192*mm,14*mm)
    c.setFont('Helvetica',7); c.setFillColor(MUTED); c.drawString(18*mm,9*mm,'THE GREAT KODAI GETAWAY · v'+D['version']); c.drawRightString(192*mm,9*mm,str(doc.page)); c.restoreState()
def link(label,url): return f'<link href="{url}" color="#DB704D"><u>{label}</u></link>'
def nav(p,apple=False): return ('https://maps.apple.com/?daddr=' if apple else 'https://www.google.com/maps/dir/?api=1&destination=')+str(p['lat'])+','+str(p['lng'])+('' if apple else '')
def card(title,body):
    return Table([[Paragraph(title,styles['H2x']),Paragraph(body,styles['Bodyx'])]],colWidths=[52*mm,118*mm],style=[('BACKGROUND',(0,0),(-1,-1),colors.white),('BOX',(0,0),(-1,-1),.5,HexColor('#D8D1C4')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),10),('RIGHTPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),9)])

story=[]
cover=Table([[Paragraph('THE GREAT<br/>KODAI GETAWAY',styles['CoverHero'])],[Paragraph('25-28 DECEMBER 2026',styles['CoverSmall'])],[Spacer(1,18*mm)],[Paragraph('Six People. Three Drivers. One Indie Artist.<br/>Zero Boring Moments.',ParagraphStyle('tag',parent=styles['CoverSmall'],fontSize=15,leading=20))],[Spacer(1,50*mm)],[Paragraph('CHENNAI · MADURAI · KODAIKANAL · KEEZHADI · CHENNAI',styles['CoverSmall'])]],colWidths=[174*mm],rowHeights=[45*mm,12*mm,20*mm,30*mm,55*mm,20*mm],style=[('BACKGROUND',(0,0),(-1,-1),INK),('TEXTCOLOR',(0,0),(-1,-1),colors.white),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('BOX',(0,0),(-1,-1),0,INK)])
story += [cover,PageBreak(),Paragraph('The holiday manifesto',styles['H1x']),Paragraph('Safety first. Rest second. Then natural beauty, good food, photography, shopping and a lot of time together. This plan deliberately leaves breathing room and treats every optional stop as droppable.',styles['Bodyx'])]
overview=[['TRAVELLERS','6 adults'],['PRIMARY DRIVERS','Ratheesh + Muma'],['OPTIONAL DRIVER','Yogesh (Yogi), only if licensed, rested and comfortable'],['STAY',D['resort']['name']+', '+D['resort']['address']],['DATES','25-28 December 2026'],['ITINERARY VERSION',D['version']+' · '+D['updated']]]
story += [Table(overview,colWidths=[45*mm,125*mm],style=[('BACKGROUND',(0,0),(0,-1),INK),('TEXTCOLOR',(0,0),(0,-1),colors.white),('BACKGROUND',(1,0),(1,-1),colors.white),('GRID',(0,0),(-1,-1),.5,HexColor('#D8D1C4')),('FONT',(0,0),(0,-1),'Helvetica-Bold',8),('FONT',(1,0),(1,-1),'Helvetica',9),('VALIGN',(0,0),(-1,-1),'TOP'),('PADDING',(0,0),(-1,-1),8)]),Spacer(1,8*mm),Paragraph('The usual suspects',styles['H1x'])]
crew_cells=[]
for c in D['crew']:
    crew_cells.append(Paragraph(f"<font color='#DB704D'><b>{c['name']} - {c['role']}</b></font><br/><b>{c['title']}</b><br/>{c['desc']}<br/><font color='#64776F'>Travelling with {c['partner']}</font>",styles['Bodyx']))
crew_rows=[crew_cells[i:i+2] for i in range(0,len(crew_cells),2)]
story += [Table(crew_rows,colWidths=[84*mm,84*mm],style=[('BACKGROUND',(0,0),(-1,-1),colors.white),('GRID',(0,0),(-1,-1),.5,HexColor('#D8D1C4')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8)]),Spacer(1,4*mm)]
story += [PageBreak(),Paragraph('Four days, with breathing room',styles['H1x'])]
for d in D['days']:
    story += [Paragraph(f"DAY {d['n']} · {d['date']} · {d['title']}",styles['H2x']),Paragraph('<b>'+d['route']+'</b><br/>'+d['summary'],styles['Bodyx'])]
    if 'stops' in d:
        for x in d['stops']: story.append(Paragraph('• '+x,styles['Bodyx']))
    else:
        for name,items in d['plans'].items():
            story.append(KeepTogether([Paragraph(name,styles['Labelx']),Paragraph(' · '.join(items),styles['Bodyx'])]))
    story.append(Spacer(1,3*mm))
story += [PageBreak(),Paragraph('Our home in the hills',styles['H1x']),Paragraph(D['resort']['name'],styles['H2x']),Paragraph(D['resort']['address'],styles['Bodyx'])]
for f in D['resort']['facts']: story.append(Paragraph('• '+f,styles['Bodyx']))
story += [Paragraph(link('Open in Google Maps',nav(D['resort']))+' &nbsp;&nbsp; '+link('Open in Apple Maps',nav(D['resort'],True)),styles['Bodyx']),Spacer(1,8*mm),Paragraph('Resort-centred route posture',styles['H1x']),Paragraph('All local plans begin and end at the Vilpatti villa. Holiday traffic makes fixed road-time promises unreliable; use live navigation before every leg. Avoid repeated lake/town crossings, skip Silver Cascade if roadside stopping is unsafe, and use a local taxi for Sunday.',styles['Bodyx'])]
story += [PageBreak(),Paragraph('Views worth the drive',styles['H1x'])]
for p in D['places']:
    verified=(f"<br/><b>Hours:</b> {p['hours']}<br/><font color='#64776F'>Source: {p['source']}</font>" if p.get('hours') else '')
    rating=(f"<br/><b>Published rating:</b> {p['rating']} ({p['reviews']})" if p.get('rating') else '')
    body=f"{p['why']}<br/><b>Time:</b> {p['duration']} · <b>Crowd:</b> {p['crowd']} · <b>Walking:</b> {p['walk']}<br/><b>Parking:</b> {p['parking']} · <b>Weather:</b> {p['weather']}{rating}{verified}<br/>{link('Google Maps',nav(p))} &nbsp; {link('Apple Maps',nav(p,True))}"
    story += [card(p['name'],body),Spacer(1,2*mm)]
story += [PageBreak(),Paragraph('Good food. Great mood.',styles['H1x']),Paragraph('Holiday hours, branch selection, prices and parking can change. Verify live before driving across town.',styles['Bodyx'])]
for p in [x for x in D['places'] if x['cat'] in ('food','cafe')]: story += [card(p['name'],p['why']+'<br/>'+link('Navigate',nav(p))),Spacer(1,3*mm)]
story += [Paragraph("Don't return empty-handed",styles['H1x']),Paragraph('Fold shopping into an existing town stop. Look for dark chocolate, roasted almond chocolate, tea, coffee, honey, cardamom and pepper. Confirm locations and prices for Meltiez, Kodai Spices and Pastry Corner before setting out.',styles['Bodyx']),PageBreak(),Paragraph('The steering committee',styles['H1x'])]
safety=[['ROTATION','Every 90-120 minutes; stretch, hydrate, toilet break'],['SLEEP','Protect 7-8 overnight hours'],['YOGESH (YOGI)','Optional only; licensed, rested and comfortable'],['GHAT ROAD','Daylight preferred, lower gear on descent, no hurried overtakes'],['SUNDAY','Prefer local taxi; split safely for church and Coaker\'s Walk, then reunite for lunch'],['FATIGUE','The schedule loses. Stop or take an overnight halt.']]
story += [Table(safety,colWidths=[42*mm,128*mm],style=[('BACKGROUND',(0,0),(0,-1),SAGE),('GRID',(0,0),(-1,-1),.5,colors.white),('PADDING',(0,0),(-1,-1),8),('FONT',(0,0),(0,-1),'Helvetica-Bold',8),('FONT',(1,0),(1,-1),'Helvetica',9)]),Spacer(1,8*mm),Paragraph('Avoid the chaos',styles['H1x']),Paragraph('Late-December 2024 reporting documented heavy queues and parking pressure around Vilpatti, Observatory and lake roads. In 2025, e-pass checks and vehicle limits caused checkpoint queues. These are historical risk indicators, not live 2026 traffic.',styles['Bodyx']),Paragraph('Check '+link('the official Tamil Nadu e-pass portal','https://epass.tnega.org/')+', '+link('live Google traffic','https://www.google.com/maps/@10.25,77.49,12z/data=!5m1!1e1')+' and '+link('IMD weather','https://mausam.imd.gov.in/')+' 72 hours before departure.',styles['Bodyx'])]
story += [Paragraph('Weather desk',styles['H1x']),Paragraph('An exact 25-28 December forecast is not reliable this far ahead. Re-check the live seven-day website forecast and IMD 72 hours before departure. Carry warm layers and rain protection; in fog, slow down, use low beam, increase following distance and drop visibility-dependent stops.',styles['Bodyx']),Paragraph('The proposed boys-only sunrise outing is a 30-40 minute paved public-road walk near the villa, not a forest trek. Do it only after the host confirms the route, in clear weather, with a buddy system and torches. Cancel for fog, rain, poor visibility, private-property ambiguity or forest access.',styles['Bodyx'])]
story += [PageBreak(),Paragraph('The damage report',styles['H1x'])]
fuel=1200/12*102; values=[('Fuel',fuel),('Villa',15309),('Madurai stay',4500),('Food',13200),('Tolls',2000),('Sightseeing',1800),('Miscellaneous',3000),('Local taxi',4000),('Shopping',4000),('Contingency',5000)]; total=sum(v for _,v in values)
budget=[[n,'Rs {:,.0f}'.format(v)] for n,v in values]+[['TOTAL','Rs {:,.0f}'.format(total)],['PER PERSON','Rs {:,.0f}'.format(total/6)]]
story += [Table(budget,colWidths=[110*mm,60*mm],style=[('GRID',(0,0),(-1,-1),.5,HexColor('#D8D1C4')),('PADDING',(0,0),(-1,-1),7),('ALIGN',(1,0),(1,-1),'RIGHT'),('FONT',(-1,-2),(-1,-1),'Helvetica-Bold',10),('BACKGROUND',(0,-2),(-1,-1),CREAM)]),Paragraph('Planning estimates only. Fuel assumes 1,200 km, 12 km/l and Rs 102/l.',styles['Smallx']),Spacer(1,7*mm),Paragraph('Packing checklist',styles['H1x'])]
checks=['Driving licences, RC, insurance, PUC, FASTag','E-pass and accommodation confirmation','Tyres, spare, brakes, coolant, oil, wipers, lights','First aid, toolkit, water and snacks','Jackets, shoes, medicines, umbrellas','Power banks, chargers, cameras','Offline Google Maps and authorised Ratsun playlist','Weather, traffic, taxi and driver rotation confirmed']
for x in checks: story.append(Paragraph('☐ '+x,styles['Bodyx']))
story += [PageBreak(),Paragraph('Travel documents',styles['H1x']),Paragraph('Never place identity documents, e-passes, booking references, private QR codes or payment information in the public repository. The website’s Personal Travel Pack tool uses a self-hosted PDF library and merges locally selected files entirely in the browser, including offline after the site has been cached.',styles['Bodyx']),Paragraph(link('Official Tamil Nadu e-pass registration','https://epass.tnega.org/'),styles['Bodyx']),Paragraph('Document readiness: licence · RC · insurance · PUC · FASTag · e-pass when required · accommodation confirmation · forest tickets when required.',styles['Bodyx']),Spacer(1,8*mm),Paragraph('Just in case',styles['H1x']),Paragraph('<b>National emergency: 112</b><br/>Use live navigation to find the nearest verified hospital, police station, petrol station and roadside assistance provider. No private phone numbers are included.',styles['Bodyx']),Paragraph(link('Hospitals near Kodaikanal','https://www.google.com/maps/search/?api=1&query=hospital+near+Kodaikanal')+' &nbsp; '+link('Police near Kodaikanal','https://www.google.com/maps/search/?api=1&query=police+station+near+Kodaikanal'),styles['Bodyx'])]
story += [PageBreak(),Paragraph('Research and verification',styles['H1x']),Paragraph('Last researched '+D['updated']+'. Re-check changing rules, opening hours, road closures, ticketing and weather immediately before travel.',styles['Bodyx'])]
for s in D['sources']: story.append(Paragraph(link(s['label'],s['url']),styles['Bodyx']))
story += [Spacer(1,12*mm),Paragraph('Known verification requirements',styles['H1x']),Paragraph('Confirm 2026 e-pass rules; Keezhadi Museum Monday/holiday hours; forest ticket requirements; villa arrival/check-out arrangements; local taxi; restaurant and shop holiday hours; Ratsun official profiles; and consented crew photographs.',styles['Bodyx']),Spacer(1,20*mm),Paragraph('Good roads. Great food. Better company.',ParagraphStyle('end',parent=styles['Hero'],alignment=TA_CENTER,textColor=ACC))]

doc=SimpleDocTemplate(OUT,pagesize=A4,rightMargin=18*mm,leftMargin=18*mm,topMargin=18*mm,bottomMargin=18*mm,title='The Great Kodai Getaway - Complete Trip Guide',author='The Great Kodai Getaway crew')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
