// トップページ(index.html)の一覧に表示するツールの定義。
// 新しいツールを追加したら、ここに1行足す(series は SERIES のキー)。
// サムネイルは `node scripts/make-thumbnails.mjs` で tools/<id>/thumb.jpg に生成される。

export const SERIES = {
    basic: { title: "ベーシック", description: "花・ネットワーク・曲線など、単体のジェネレーター" },
    badge: { title: "バッジ / 紋章シリーズ", description: "同色図形の重なりで1つのシルエットを作る紋章風バッジ" },
    gradient: { title: "グラデーションシリーズ", description: "フィロタキシス配置で複数のグラデーション図形を生成" }
};

export const TOOLS = [
    { id: "0002_OneFlower", name: "一輪の花", series: "basic" },
    { id: "0004_Twinkles", name: "キラキラ", series: "basic" },
    { id: "0005_FlowerGarden", name: "花畑", series: "basic" },
    { id: "0013_ColorfulStripes", name: "カラフルストライプ", series: "basic" },
    { id: "0015_CircleonCircumference", name: "円周上の円", series: "basic" },
    { id: "0026_Network", name: "ネットワーク", series: "basic" },
    { id: "0028_Snowflake", name: "雪の結晶", series: "basic" },
    { id: "0035_ControlGrid", name: "コントロールグリッド", series: "basic" },
    { id: "0049_FlowerRing", name: "花のリング", series: "basic" },
    { id: "0050_CircularNetwork", name: "円形ネットワーク", series: "basic" },
    { id: "0051_RuledSurface", name: "線織面", series: "basic" },
    { id: "0052_CurledBloom", name: "渦巻く花", series: "basic" },
    { id: "0053_CurveField", name: "曲線の流れ場", series: "basic" },
    { id: "0054_RibbonWave", name: "リボンウェーブ", series: "basic" },
    { id: "0055_VineNetwork", name: "弧のネットワーク", series: "basic" },
    { id: "0056_LissajousPath", name: "リサージュ曲線", series: "basic" },
    { id: "0057_PetalScatter", name: "花弁の散布", series: "basic" },
    { id: "0058_TangentCircles", name: "円の共通接線", series: "basic" },
    { id: "0059_VineCreeper", name: "ツタ", series: "basic" },
    { id: "0060_PetalUnionBadge", name: "花弁融合バッジ", series: "badge" },
    { id: "0061_TrefoilClusterBadge", name: "三つ葉クラスター", series: "badge" },
    { id: "0062_StarburstUnionBadge", name: "菊紋スターバースト", series: "badge" },
    { id: "0063_LayeredPolygonMedallion", name: "多角形メダリオン", series: "badge" },
    { id: "0064_QuadrantCrossBadge", name: "十字クアドラント", series: "badge" },
    { id: "0065_LandscapeCrestBadge", name: "風景の紋章", series: "badge" },
    { id: "0066_DiamondClusterBadge", name: "ダイヤクラスター", series: "badge" },
    { id: "0067_TriangleFanBadge", name: "三角ファン", series: "badge" },
    { id: "0068_RingTargetBadge", name: "リングターゲット", series: "badge" },
    { id: "0069_NestedMixBadge", name: "入れ子ミックス", series: "badge" },
    { id: "0070_LinearGradientBand", name: "直線グラデーション帯", series: "gradient" },
    { id: "0071_RadialGradientOrb", name: "放射グラデーション球", series: "gradient" },
    { id: "0072_ConicGradientWheel", name: "円錐グラデーション車輪", series: "gradient" },
    { id: "0073_GradientWaveRibbons", name: "波打つリボン", series: "gradient" },
    { id: "0074_DiagonalGradientStripes", name: "斜めストライプ", series: "gradient" },
    { id: "0075_GradientRingsPulse", name: "リングパルス", series: "gradient" },
    { id: "0076_GradientDotsMatrix", name: "ドットマトリクス", series: "gradient" },
    { id: "0077_GradientTriangleMesh", name: "ローポリメッシュ", series: "gradient" },
    { id: "0078_GradientArcSpectrum", name: "アークスペクトラム", series: "gradient" },
    { id: "0079_GradientBlobCluster", name: "ブロブクラスター", series: "gradient" },
    { id: "0080_LissajousCircleStringArt", name: "リサージュ×円のストリングアート", series: "basic" },
    { id: "0081_LissajousCircleStringArt3D", name: "リサージュ×円のストリングアート 3D", series: "basic" }
];
