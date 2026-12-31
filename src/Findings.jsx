import React from 'react'

export function Findings(){
 const policies=[
  ['640 × 384 · standard',105,29],
  ['1280 × 768 · stricter',101,12],
  ['1280 × 768 · more candidates',133,84]
 ]
 return <div className="evidence14 research15">
  <div className="eyebrow"><b/> Search and GPU batch mining &nbsp; / &nbsp; v0.15.0</div>
  <h2>Five clips from three drives.</h2>
  <p>We searched for potential work zones with a pedestrian within one second. Three <a href="https://www.cvlibs.net/datasets/kitti/raw_data.php">KITTI</a> drives yielded 18 candidates. Requiring equipment to appear in three consecutive scans left eight. A cap of two per drive put five clips from all three drives in the queue. None has an independent scenario label.</p>
  <div className="grid stats">{[['58.82 ms','median search in a synthetic index'],['17.42','camera images mined per second'],['13.7%','higher throughput with batches of four']].map(([n,label])=><div key={n}><strong>{n}</strong>{label}</div>)}</div>
  <p className="note"><strong>One million synthetic intervals.</strong> A separate search required panels, a nearby pedestrian or cyclist, a gap of at most one second and a track of at least three scans. We selected 20 clips across 15 of 1,000 drives from 17,430 matches. Five searches per build gave medians of 58.14 and 58.82 ms. These times exclude indexing, perception and human review.</p>
  <p className="note detail"><strong>GPU batch mining.</strong> DirectML processed 1,521 camera and LiDAR pairs in 87.32 s on an RX 560X. A separate trial sampled every third scan. The same 508 images took 33.01 s individually and 29.03 s in batches of four, with identical candidate counts. Both exclude conversion, model startup and indexing.</p>
  <h3>How many beacons did the model miss?</h3>
  <p>We trained a separate detector on 310 images and chose thresholds on 74 validation images. On 156 images from eight held-out recordings, the standard setting missed 326 of 431 traffic beacons. Higher resolution at the same threshold recovered 28 more matches and added 55 extra boxes.</p>
  <div className="auditTable"><table aria-label="Traffic beacon boxes at 0.50 overlap"><thead><tr><th>Beacon search</th><th>Matched</th><th>Extra</th><th>Missed</th><th>Precision</th><th>Recall</th></tr></thead>
  <tbody>{policies.map(([name,m,e])=><tr key={name}><td>{name}</td><td>{m}</td><td>{e}</td><td>{431-m}</td><td>{(100*m/(m+e)).toFixed(1)}%</td><td>{(100*m/431).toFixed(1)}%</td></tr>)}</tbody></table></div>
  <p className="note detail">One-to-one box matching at 0.50 IoU. Higher resolution was an exploratory follow-up. Object recall cannot establish how many scenarios were missed. Review unflagged footage and check model rights before a pilot.</p>
  <p className="note detail">Adapted from <a href="https://doi.org/10.5281/zenodo.22914618">Austrian Highway Roadwork Views v1.0.0</a> by F. B. Oberhauser and coauthors, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We selected recordings, resized images and trained on three label types. <a href="https://www.mdpi.com/2306-5729/11/11/304">Read the dataset paper</a>.</p>
  <h3>Can it sustain 60 FPS at 1080p?</h3>
  <p><strong>On-screen performance remains unverified.</strong> We rendered 3,600 frames into a 1080p texture on a Vega 8, with up to 1,034,361 points. Offscreen throughput averaged 157.64 frames/s alone and 123.52 frames/s during separate GPU mining. In the concurrent run, 56 observed completion gaps exceeded 16.67 ms. The longest was 56.29 ms. These short tests omit presentation and live prediction overlays. The 30-minute screen test remains open.</p>
 </div>
}
