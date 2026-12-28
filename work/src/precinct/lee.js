import {markDoors} from './teachingDoors.js';

// The display case separates the westbound stair from the G/F corridor.
// Do not route behind the case or allow a shortcut through the lift core.
export function leeBuilding({mark,path,link}){
  const g=91.61,first=95.91,third=104.445;
  markDoors(mark,'JL');
  mark('jlEntry',4.26,-54.383,g,'James Hsioung Lee · inside the glass');
  mark('jlStair',4.26,-55.393,g,'G/F · stair junction');
  mark('jlDirectory',4.26,-59.44,g,'G/F · blue directory');
  mark('jlBend',.149,-68.037,g,'G/F · G01 passage');
  path('JL','jlEntry','walk',.39,
    'Go through the glass doors under the silver lettering.',
    'Go outside towards the covered walk.',[4.268,-53.899,g]);
  path('jlEntry','jlStair','walk',.39,
    'Look for the stairs on your right.','Continue straight to the glass doors.');
  path('jlStair','jlDirectory','walk',.651,
    'Walk past the stairs and the display case.',
    'Follow the display case back to the glass entrance.');
  path('jlDirectory','jlBend','walk',.42,
    'Turn right after the display case, then left into the narrow passage.',
    'Pass the lifts, turn right around the case, then left at the directory.',
    [2.22,-59.44,g],[.103,-59.44,g],[-.155,-59.702,g],[-.155,-65.523,g]);
  path('jlBend','JLG01','walk',.39,
    'Look right for G01.','Turn back along the corridor towards the lifts.');
  path('jlBend','JLG05','walk',.437,
    'Continue past G01. Turn left at the corner and look right for G05.',
    'Turn left, then right at the corner. Pass G01 on your left.',
    [.187,-70.526,g],[2.034,-70.753,g]);

  mark('jlHalf',-1.515,-54.818,93.674,'Stair landing');
  mark('jlFirst',-1.515,-59.621,first,'1/F · stair landing');
  mark('jlGlass',0,-63.14,first,'1/F · glass doors');
  path('jlStair','jlHalf','stairs',.361,
    'Turn right and climb the stairs beside the window.',
    'Go down by the window and turn left towards the entrance.',
    [3.181,-55.393,g],[2.673,-54.818,g],[2.44,-54.818,g],[-.961,-54.818,93.674]);
  path('jlHalf','jlFirst','stairs',.349,
    'Turn left and continue up to 1/F.',
    'Go down and turn right at the landing.',
    [-1.515,-55.459,93.674],[-1.515,-58.96,first]);
  path('jlFirst','jlGlass','walk',.371,
    'Turn left at the top, then right through the glass doors.',
    'Continue to the end and turn left to the stairs.',
    [-.327,-59.621,first],[0,-59.919,first]);
  // The blue doors line the same passage. Use their actual viewing
  // points as the route so a walk from either end stops by the sign.
  path('jlGlass','JL106','walk',.378,
    'Continue beside the display case to the double doors marked 106.',
    'Go past the display case towards the glass doors.',[0,-66.275,first]);
  path('JL106','JL105','walk',.36,
    'Bear left towards 105 on the angled wall.',
    'Head towards the double doors marked 106.');
  path('JL105','JL104','walk',.392,
    'Continue to the bend. The door marked 104 is on your left.',
    'Head back towards the framed picture beside 105.');

  mark('jlLiftG',5.452,-61.37,g,'James Hsioung Lee · G/F lift');
  mark('jlLift3',5.452,-61.37,third,'James Hsioung Lee · 3/F lift');
  path('jlDirectory','jlLiftG','walk',.332,
    'Continue beyond the directory. The lift is on your right.',
    'Go left out of the lift, then towards the display case.',
    [5.298,-59.788,g],[5.452,-60.314,g]);
  link('jlLiftG','jlLift3','lift','Take the lift to 3/F.','Take the lift to G/F.',['transfer']);
  path('jlLift3','JL314A','walk',.47,
    'Turn left out of the lift and go around the stairwell. Look left for 314A.',
    'Follow the passage around the stairwell to the lift.',
    [5.452,-58.743,third],[4.998,-58.591,third],[.612,-58.591,third],[.254,-59.052,third]);
}
