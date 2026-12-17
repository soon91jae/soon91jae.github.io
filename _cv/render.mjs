import {readFileSync,writeFileSync,} from 'node:fs'
const read = path => readFileSync(path,'utf8')
const write = (path,data) => writeFileSync(path,data)
const clean = s => s.replace(/\$\^\*\$/g,'*').replace(/\\(?:textbf|emph|it)\b|[{}]/g,'')
  .replace(/\\&/g,'&').replace(/\s+/g,' ').trim()
function html(s) {
  const value = clean(s)
  if (value.includes('\\')) throw Error('Unsupported LaTeX in rubric: '+value)
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
const sections = ['education','employment','research_interest','teaching','invited_talk','awards','academic_services']
function render(name) {
  const src = read(name+'.tex').replace(/(?<!\\)%.*$/gm,'')
  const title = src.match(/\\begin\{rubric\}\{([^}]+)\}/)[1]
  const rows = [...src.split('\\end{rubric}')[0].matchAll(/\\entry\*\[([^\]]+)\]([\s\S]*?)(?=\\entry\*|$)/g)]
  if (!rows.length || rows.length !== src.split('\\entry').length-1) throw Error(name)
  return '## '+(name==='research_interest'?'Research Interests':title)+'\n\n'+rows.map(([,date,body])=>{
    const parts=body.trim().split(/\\par\b/).map(html)
    const bold=body.trim().match(/^\\textbf\{([^}]+)\}/)
    if(bold) parts[0]=parts[0].replace(html(bold[1]),'<strong>'+html(bold[1])+'</strong>')
    const label=html(date).replace(' -- ','–')
    if(name==='academic_services') return '## '+label+'\n\n'+parts.join(' ').replaceAll(' --','–present')
    return '<div class="cv-item"><div class="cv-date">'+label+'</div><div>'+parts.join('<br>')+'</div></div>'
  }).join('\n\n')
}
const cv='../_pages/cv.md', service='../_pages/service.md'
const current=read(cv)
if (!current.includes('## Education') || !current.includes('## Publications & Academic Service')) throw Error('Check CV layout')
write(cv,current.split('## Education')[0].replace(/\[Download CV \(PDF\)\].*\n\n/g,'')+
  ('[Download CV (PDF)](/files/Sunjae-Kwon-CV.pdf)\n\n')+
  sections.slice(0,-1).map(render).join('\n\n')+'\n\n## Publications & Academic Service'+current.split('## Publications & Academic Service')[1])
write(service,read(service).split('\n##')[0].trimEnd()+'\n\n'+render('academic_services').split('\n\n').slice(1).join('\n\n')+'\n')


const courses = read('teaching.tex').split('\\entry*[').slice(1)
const page = ['---','layout: single','title: "Teaching"','permalink: /teaching/','author_profile: true','---','']
let institution
for (const course of courses) {
  const [school, body] = course.split('] ')
  if (school !== institution) {
    institution = school
    page.push('## '+(school === 'UMass Amherst' ? 'University of Massachusetts Amherst' : html(school)), '', '*Teaching Assistant*', '')
  }
  const [title, terms, summary] = body.split('\\end{rubric}')[0].split('\\par ').map(html)
  page.push('<div class="cv-item"><div class="cv-date">'+terms.split(', ').reverse().join('<br>')+'</div><div><strong>'+title.replace(' (Teaching Assistant)','')+'</strong><br>'+summary+'</div></div>', '')
}
page.push('## Teaching Award', '', '[Dean’s Award for Excellence in Teaching](/cv/#awards-and-achievements)  ', 'Sogang University · System Programming · Spring 2015', '')
write('../_pages/teaching.md', page.join('\n'))
