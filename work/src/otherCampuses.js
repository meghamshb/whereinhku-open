// Satellite sites use their own local starts. The walkable graph deliberately
// stops at hospital approaches. Staff directions and current site access apply.
export function sassoon({at,link}){
  at('pok',-577.2,-1458.1,142.82,'Sassoon Road footbridge');
  at('junction',-576.1,-1455.1,135.65,'Sassoon Road lift');
  at('3SR',-576.72,-1467.83,139.06,'Academic Building · 2/F side');
  at('threeGate',-585.19,-1501.26,130.94,'3 Sassoon Road · street side');
  at('sasCross',-576.4,-1466.6,133.52,'Sassoon Road crossing');
  at('HKJC',-613.47,-1542,126.94,'5 Sassoon Road approach');
  at('hill',-707.1,-1639.2,110.12,'Sassoon Road bend');
  at('med',-740.7,-1661.9,105.99,'21 Sassoon Road');
  // Lands B31266 has the 21 Sassoon Road covered gallery at 105.96.
  // The lower garden beneath it is a different level. HKU Med's photo guide
  // follows the south arm past the lecture theatres (LegCo 2019, pp. 25–26).
  const gallery=105.96;
  at('wmwCourt',-738.62,-1685.17,gallery,'Faculty roundabout · covered passage');
  at('WMW',-744.25,-1684.79,gallery,'William M.W. Mong Block · G/F entrance');
  at('LAB',-716.45,-1734.34,gallery,'Laboratory Block · covered G/F approach');
  at('qm',-502.7,-1441,142.8,'Queen Mary footbridge');
  at('qmLobby',-505.6,-1440.7,151.82,'Hospital side footbridge');
  at('qmUpper',-476.4,-1450.4,152.46,'Hospital approach lift');
  at('qmRoad',-475.8,-1450.2,159.09,'Hospital road level');
  at('qmFork',-473.38,-1445.97,159.09,'Hospital road junction');
  at('qmNorth',-472,-1341.8,160.03,'Block K forecourt');
  at('QMK',-458.22,-1342.91,160.03,'Block K approach');
  at('QMJ',-443.6,-1352.5,159.83,'Block J approach');
  at('QPB',-437,-1507.6,153.19,'Professorial Block approach');
  at('QNC',-408.5,-1551.4,152.59,'New Clinical Building approach');
  at('blockCross',-418.4,-1562.3,150.65,'Hospital crossing');
  at('QMT',-298.12,-1634.93,157.41,'Block T approach');

  // The Academic Building has distinct bridge and street entrances. A through
  // trip down Sassoon Road does not use the building as a shortcut.
  link('pok','3SR','stairs','At the end of the bridge, enter beside the lift. Take the stairs down to the 2/F automatic doors.','From 2/F, go up the stairs to the footbridge by the lift.',['academic'],[-578.4,-1460.5,142.81],[-577.13,-1466.16,139.19]);
  link('pok','junction','lift','Use the lift next to the bridge exit for the Sassoon Road footway.','Take the lift to the Queen Mary footbridge.',['transfer']);
  link('junction','sasCross','stairs','Follow the footway and the steps down to the marked crossing on Sassoon Road.','Take the steps up and follow the path to the footbridge lift.',[],[-578.8,-1456.1,135.85],[-583.6,-1460.4,136.57],[-585,-1461.9,136.61],[-584.3,-1462.5,136.55],[-583.32,-1463.39,136.5],[-580,-1466.4,133.94],[-578,-1467.9,133.52]);
  link('sasCross','threeGate','slope','Use the zebra crossing. Turn downhill on the Academic Building side of Sassoon Road.','At the zebra crossing, cross to the steps for the bridge lift.',[],[-570.1,-1469.7,133.63],[-568.9,-1470.2,133.62],[-576.7,-1485.4,132.3]);
  link('threeGate','3SR','escalator','At No. 3, enter at street level and use the escalators for the 2/F lobby.','Use the escalators for the G/F street exit at No. 3.',['transfer']);
  link('threeGate','HKJC','slope','Continue downhill past No. 3 towards the Jockey Club Building at No. 5.','Follow Sassoon Road uphill to the street entrance at No. 3.',[],[-588,-1506.7,130.41],[-591.5,-1512,130.2],[-596.3,-1518.5,129.22],[-599.9,-1524.3,128.94],[-607,-1533.4,128.23],[-611.1,-1538.8,127.65]);
  link('HKJC','hill','slope','Follow the footway downhill towards 21 Sassoon Road. Use the marked crossings.','Walk uphill towards the Jockey Club Building.',[],[-622.6,-1554.6,124.32],[-629.2,-1559,124.4],[-656,-1581.1,120.8],[-657.1,-1581.5,120.1],[-662.4,-1586.6,119],[-667.9,-1592.6,116.82],[-674,-1600.6,116.18],[-678.9,-1607,115.62],[-687.55,-1618.7,111.69],[-690.7,-1627.5,111],[-689.1,-1633,110.6],[-687.9,-1636.2,110.47],[-692.2,-1641,108.9],[-695.2,-1638.5,109.4],[-700.4,-1636.1,110.1],[-704.6,-1637.5,110.69]);
  link('hill','med','slope','Look for the Faculty of Medicine entrance at No. 21.','Follow the bend uphill.',[],[-708.7,-1640.9,108.88],[-713.9,-1647.7,108.13],[-725.6,-1655.6,106.65],[-733.6,-1657.9,106.04],[-735.8,-1658.5,106.21]);
  link('med','wmwCourt','walk',
    'Follow the footway around the east side of the roundabout. Look for the tall blue windows above the entrance.',
    'Follow the roundabout footway back to Sassoon Road.',['',.94],
    [-739.6,-1663.2,105.94],[-736,-1663.5,105.98],[-733.1,-1664.7,gallery],[-730.4,-1668.4,gallery],
    [-729.7,-1672.3,gallery],[-729.96,-1674.95,gallery],[-730.84,-1677.68,gallery],
    [-731.89,-1679.7,gallery],[-735.54,-1682.79,gallery]);
  link('wmwCourt','WMW','walk',
    'Continue to the glass doors of William M.W. Mong Block, facing the roundabout.',
    'With the roundabout ahead of you, turn right for the covered passage.',['',.84],
    [-741.12,-1685.32,gallery],[-742.89,-1684.73,gallery]);
  link('wmwCourt','LAB','walk',
    'Take the curved covered passage to the left of the Mong Block entrance. Keep the garden on your left. Continue past the lecture theatres for the glass doors ahead.',
    'Return along the covered passage. Keep the garden on your right and continue to the faculty roundabout.',['',.94],
    [-736.4,-1685.42,gallery],[-735.68,-1686.65,gallery],[-734.27,-1688.26,gallery],
    [-735.29,-1692.17,gallery],[-735.86,-1696.1,gallery],[-735.97,-1700.58,gallery],
    [-735.76,-1704.31,gallery],[-734.84,-1709.59,gallery],[-733.13,-1714.77,gallery],
    [-730.93,-1719.35,gallery],[-728.06,-1723.73,gallery],[-724.91,-1727.41,gallery],
    [-721.17,-1730.79,gallery]);
  link('pok','qm','bridge','Cross the covered footbridge towards Queen Mary Hospital.','Follow the bridge towards the Sassoon Road campus.',['footbridge'],[-563.2,-1464.6,142.82],[-557.6,-1464.7,142.82],[-547.9,-1469.4,142.82],[-540.7,-1455,142.82],[-541.5,-1452.4,142.82],[-507.8,-1440.8,142.82],[-507.1,-1442.5,142.82]);
  link('qm','qmLobby','lift','Follow signs for the lift up to the hospital connection.','Use the signed connection to the Pok Fu Lam Road bridge.',['transfer']);
  link('qmLobby','qmUpper','bridge','Follow the higher walkway towards the hospital lifts.','Follow the higher walkway towards Pok Fu Lam Road.',['footbridge'],[-500.8,-1455.5,151.82],[-496.1,-1453.9,151.82],[-478.9,-1448,152.49],[-477.4,-1447.5,152.49]);
  link('qmUpper','qmRoad','lift','Use the lift to reach hospital road level. Check current access with hospital staff.','Use the lift down to the covered walkway.',['transfer']);
  // Public forecourt only. The campus plan shows K opposite S and J
  // beside L. Both walks stop before entering clinical buildings.
  link('qmRoad','qmFork','walk','Continue to the junction at hospital road level.','Follow signs back to the hospital lift.',[],[-476.4,-1447.1,159.09]);
  link('qmFork','qmNorth','walk','Follow the footway towards Blocks S and K. Continue around the bend by Block S.','Follow the footway past Block S towards the lift for the footbridge.',[],
       [-483.2,-1417.28,159.55],[-488.62,-1401.47,159.24],[-492.97,-1389.94,159.52],[-494.28,-1386.47,159.62],[-492.9,-1384,159.62],[-491.3,-1381.3,159.62],[-481.7,-1364.7,159.82],[-479.93,-1361.54,160.01],[-475.77,-1354.32,160.22],[-472.69,-1345.62,160.08]);
  link('qmNorth','QMK','walk','Look for the visitor signs at Block K. Check the current access route.','Pass the Block K frontage towards the bend.',[]);
  link('QMK','QMJ','walk','Follow the marked crossing towards Block J. Check reception for the current entrance.','Use the marked crossing towards Block K.',[],[-453.8,-1355.7,159.85],[-449.3,-1354.3,159.84]);
  link('qmFork','QPB','walk','Follow hospital signs past the crossings towards the Professorial Block.','Follow signs for the hospital lifts.',[],[-471.1,-1445.27,158.96],[-465.4,-1443.6,157.12],[-461.9,-1452.8,157.02],[-456.1,-1467.9,156.1],[-450.7,-1479.8,155.61],[-450,-1481.3,155.04],[-439,-1502.6,153.38],[-432.3,-1503.8,153.38],[-432.1,-1506.84,153.53]);
  link('QPB','QNC','walk','Continue towards New Clinical Building.','Head towards Professorial Block.',[],[-435.3,-1510.3,153.21],[-429.1,-1509.6,153.4],[-409,-1542.8,152.65]);
  link('QNC','blockCross','walk','Look for the pedestrian crossing towards the Block T approach.','Follow the crossing back towards New Clinical Building.',[],[-407.4,-1556.8,152.19],[-413,-1556.4,151.81]);
  link('blockCross','QMT','walk','Continue on the signed path to Block T. Follow the current hospital route.','Follow the hospital path to the crossing.',[],[-411.6,-1568,150.7],[-395.1,-1582.8,150.93],[-385,-1589.7,151.05],[-363.2,-1604.6,151.32],[-355.2,-1601.8,152.08],[-351.8,-1603.6,152.51],[-346.9,-1605.2,153.02],[-329.9,-1605.7,154.5],[-329.6,-1615.3,154.22],[-320.2,-1618.7,154.61],[-306.5,-1621.2,155.22],[-300.1,-1624.4,156.29],[-298.6,-1628.7,156.84]);
}
export function cyberport({at,link}){
  at('cp4',-507.1,-2590.4,11.18,'Cyberport 4 · Level 1 drop-off');
  at('CP4A',-498.9,-2582.4,11.19,'Block A lobby approach');
  at('CP4B',-510,-2588.5,11.16,'Block B lobby approach');
  link('cp4','CP4A','walk','From the drop-off follow signs across the drive to Block A.','From Block A head to the Level 1 drop-off.',[],[-503,-2586,11.2]);
  link('cp4','CP4B','walk','Enter the curved Block B by the drop-off.','Leave by the Block B shuttle lobby.',[]);
}
export function dental({at,link}){
  at('hospitalRoad',853.4,361.1,22.7,'Eastern Street / Hospital Road');
  at('PPDH',876.9,360.13,25.61,'34 Hospital Road approach');
  link('hospitalRoad','PPDH','slope','Follow Hospital Road east to the Prince Philip Dental Hospital. Check the public entrance signs.','Walk west on Hospital Road towards Eastern Street.',[],[859.6,360.8,23.64],[864.7,360.6,24.01]);
}
