import React, { Component } from "react";
import "../../style/referencePage";

class ReferencePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      referenceList: [
        {
          key: "1",
          detail:
            "[1] Anderson, M.J., and Willis, T.J. (2003). Canonical analysis of principal coordinates: a useful method of constrained ordination for ecology. Ecology 84, 511-525."
        },
        {
          key: "2",
          detail:
            "[2] Anderson, M.J., Ellingsen, K.E. and McArdle, B.H. (2006) Multivariate dispersion as a measure of beta diversity. Ecology Letters 9, 683-693."
        },
        {
          key: "3",
          detail:
            "[3] Anderson, M.J., Walsh, D.C.I. (2013) Permanova, anosim, and the mantel test in the face of heterogeneous dispersions: what null hypothesis are you testing? Ecological Monographs 83(4), 557-574."
        },
        {
          key: "4",
          detail:
            "[4] Asnicar, F., Weingart, G., Tickle, T.L., Huttenhower, C., and Segata, N. (2015). Compact graphical representation of phylogenetic data and metadata with GraPhlAn. Peerj 3."
        },
        {
          key: "5",
          detail:
            "[5] Bastian M., Heymann S., Jacomy M. (2009). Gephi: an open source software for exploring and manipulating networks. International AAAI Conference on Weblogs and Social Media."
        },
        {
          key: "6",
          detail:
            "[6] Benjamini, Y., & Hochberg, Y. (1995). Controlling the false discovery rate: a practical and powerful approach to multiple testing. Journal of the Royal Statistical Society Series B (Methodological), 57(1), 289-300."
        },
        {
          key: "7",
          detail:
            "[7] Blaxter, M., Mann, J., Chapman, T., Thomas, F., Whitton, C., Floyd, R., and Abebe, E. (2005). Defining operational taxonomic units using DNA barcode data. Philos Trans R Soc B-Biol Sci 360, 1935-1943."
        },
        {
          key: "8",
          detail:
            "[8] Bokulich, N.A., Subramanian, S., Faith, J.J., Gevers, D., Gordon, J.I., Knight, R., Mills, D.A., and Caporaso, J.G. (2013). Quality-filtering vastly improves diversity estimates from Illumina amplicon sequencing. Nat Methods 10, 57-U11."
        },
        {
          key: "9",
          detail:
            "[9] Bokulich, N. A. , Kaehler, B. D. , Ram, R. J. , Matthew, D. , Evan, B. , & Rob, K. , et al. (2018). Optimizing taxonomic classification of marker-gene amplicon sequences with qiime 2’s q2-feature-classifier plugin. Microbiome, 6(1), 90-."
        },
        {
          key: "10",
          detail:
            "[10] Bray, J. R., & Curtis, J. T. (1957). An ordination of the upland forest communities of southern wisconsin. Ecological Monographs, 27."
        },
        {
          key: "11",
          detail:
            "[11] Breiman, L. (2001). Random forests. Mach Learn 45, 5-32."
        },
        {
          key: "12",
          detail:
            "[12] Callahan, B. J., Mcmurdie, P. J., Rosen, M. J., Han, A. W., Johnson, A. J., & Holmes, S. P. (2016). Dada2: high-resolution sample inference from illumina amplicon data. Nature Methods, 13(7), 581-583."
        },
        {
          key: "13",
          detail:
            "[13] Caporaso, J.G., Kuczynski, J., Stombaugh, J., Bittinger, K., Bushman, F.D., Costello, E.K., Fierer, N., Pena, A.G., Goodrich, J.K., Gordon, J.I., et al. (2010). QIIME allows analysis of high-throughput community sequencing data. Nat Methods 7, 335-336."
        },
        {
          key: "14",
          detail:
            "[14] Caspi, R., Altman, T., Billington, R., Dreher, K., Foerster, H., & Fulcher, C. A., et al. (2008). The metacyc database of metabolic pathways and enzymes and the biocyc collection of pathway/genome databases. Nucleic Acids Research 40(Database issue), D742."
        },
        {
          key: "15",
          detail:
            "[15] Chao, A. (1984). Nonparametric Estimation of the Number of Classes in a Population. Scandinavian Journal of Statistics 11, 265-270."
        },
        {
          key: "16",
          detail:
            "[16] Chao, A., and Shen, T.J. (2004). Nonparametric prediction in species sampling. J Agric Biol Environ Stat 9, 253-269."
        },
        {
          key: "17",
          detail:
            "[17] Chao, A., and Yang, M.C.K. (1993). Stopping rules and estimation for recapture debugging with unequal failure rates. Biometrika 80, 193-201."
        },
        {
          key: "18",
          detail:
            "[18] Clarke, K.R. (1993). Non-parametric multivariate analyses of changes in community structure. Australian Journal of Ecology 18, 117-143."
        },
        {
          key: "19",
          detail:
            "[19] Cole, J.R., Wang, Q., Cardenas, E., Fish, J., Chai, B., Farris, R.J., Kulam-Syed-Mohideen, A.S., McGarrell, D.M., Marsh, T., Garrity, G.M., et al. (2009). The Ribosomal Database Project: improved alignments and new tools for rRNA analysis. Nucleic Acids Res 37, D141-D145."
        },
        {
          key: "20",
          detail:
            "[20] Deng, Y., Jiang, Y. H., Yang, Y., He, Z., Luo, F., and Zhou, J. (2012). Molecular ecological network analyses. BMC Bioinformatics 13(1), 113-."
        },
        {
          key: "21",
          detail:
            "[21] DeSantis, T.Z., Hugenholtz, P., Larsen, N., Rojas, M., Brodie, E.L., Keller, K., Huber, T., Dalevi, D., Hu, P., and Andersen, G.L. (2006). Greengenes, a chimera-checked 16S rRNA gene database and workbench compatible with ARB. Appl Environ Microbiol 72, 5069-5072."
        },
        {
          key: "22",
          detail:
            "[22] Edgar, R.C. (2010). Search and clustering orders of magnitude faster than BLAST. Bioinformatics 26, 2460-2461."
        },
        {
          key: "23",
          detail:
            "[23] Edgar, R.C., Haas, B.J., Clemente, J.C., Quince, C., and Knight, R. (2011). UCHIME improves sensitivity and speed of chimera detection. Bioinformatics 27, 2194-2200."
        },
        {
          key: "24",
          detail:
            "[24] Franzosa, E.A., McIver, L.J., Rahnavard G., Thompson, L.R. Schirmer, M., Weingart, G., Lipson, K.S., Knight, R., Caporaso,J.G., Segata, N. & Huttenhower C. (2018). Species-level functional profiling of metagenomes and metatranscriptomes. Nature Methods 15, 962–968."
        },
        {
          key: "25",
          detail:
            "[25] Faith, D. P. (1992). Conservation evaluation and phylogenetic diversity. Biological Conservation 61, 1-10."
        },
        {
          key: "26",
          detail:
            "[26] Faust, K., and Raes, J. (2012). Microbial interactions: from networks to models. Nat Rev Microbiol 10, 538-550."
        },
        {
          key: "27",
          detail:
            "[27] Douglas, G.M., Maffei, V.J., Zaneveld, J.R., Yurgel, S.N., Brown, J.R., Taylor, C.M., Huttenhower, C. & Langille, M.G.I. (2020). PICRUSt2 for prediction of metagenome functions. Nature Biotechnology 38, 685–688."
        },
        {
          key: "28",
          detail:
            "[28] Good, I. J. (1958). The population frequency of species and theestimation of the population parameters. Biometrics 40, 237-246."
        },
        {
          key: "29",
          detail:
            "[29] Hamilton, N. (2016). ggtern: An Extension to 'ggplot2', for the Creation of Ternary Diagrams."
        },
        {
          key: "30",
          detail:
            "[30] Heck, K.L., van Belle, G., and Simberloff, D. (1975). Explicit Calculation of the Rarefaction Diversity Measurement and the Determination of Sufficient Sample Size. Ecology 56, 1459-1461."
        },
        {
          key: "31",
          detail:
            "[31] Huson, D.H., Mitra, S., Ruscheweyh, H.-J., Weber, N., and Schuster, S.C. (2011). Integrative analysis of environmental sequences using MEGAN4. Genome Res 21, 1552-1560."
        },
        {
          key: "32",
          detail:
            "[32] Jaccard, P. (1908). Nouvelles recherches sur la distribution florale. Bulletin de la Societe Vaudoise des Sciences Naturelles 44, 223-270."
        },
        {
          key: "33",
          detail:
            "[33] Katoh, & K. (2002). Mafft: a novel method for rapid multiple sequence alignment based on fast fourier transform. Nucleic Acids Research, 30(14), 3059-3066."
        },
        {
          key: "34",
          detail:
            "[34] Kemp, P.F., and Aller, J.Y. (2004). Bacterial diversity in aquatic and other environments: what 16S rDNA libraries can tell us. FEMS Microbiol Ecol 47, 161-177."
        },
        {
          key: "35",
          detail:
            "[35] Koljalg, U., Nilsson, R.H., Abarenkov, K., Tedersoo, L., Taylor, A.F.S., Bahram, M., Bates, S.T., Bruns, T.D., Bengtsson-Palme, J., Callaghan, T.M., et al. (2013). Towards a unified paradigm for sequence-based identification of fungi. Molecular Ecology 22, 5271-5277."
        },
        {
          key: "36",
          detail:
            "[36] Langille, M.G.I., Zaneveld, J., Caporaso, J.G., McDonald, D., Knights, D., Reyes, J.A., Clemente, J.C., Burkepile, D.E., Thurber, R.L.V., Knight, R., et al. (2013). Predictive functional profiling of microbial communities using 16S rRNA marker gene sequences. Nature Biotechnology 31, 814-+."
        },
        {
          key: "37",
          detail:
            "[37] Legendre, P. & Legendre, L. (1998). Numerical ecology (second edition)."
        },
        {
          key: "38",
          detail:
            "[38] Ley, R.E., Hamady, M., Lozupone, C., Turnbaugh, P.J., Ramey, R.R., Bircher, J.S., Schlegel, M.L., Tucker, T.A., Schrenzel, M.D., Knight, R., et al. (2008a). Evolution of mammals and their gut microbes. Science 320, 1647-1651."
        },
        {
          key: "39",
          detail:
            "[39] Ley, R.E., Lozupone, C.A., Hamady, M., Knight, R., and Gordon, J.I. (2008b). Worlds within worlds: evolution of the vertebrate gut microbiota. Nat Rev Microbiol 6, 776-788."
        },
        {
          key: "40",
          detail:
            "[40] Li H.Y., (2019). The Biodiversity of Paddy Soil Microbial Community and its Correlations with the Chemodiversity of Dissolved Organic Matter across Typical Regions in China. Ph.D. Dissertation. Zhejiang: Zhejiang University."
        },
        {
          key: "41",
          detail:
            "[41] Liaw, A., and Wiener, M. (2002). Classification and regression by randomForest. R News 2, 18-22."
        },
        {
          key: "42",
          detail:
            "[42] Stilianos L., and Michael D., (2018). Efficient comparative phylogenetics on large trees. Bioinformatics, 34, Issue 6(34), 1053–1055."
        },
        {
          key: "43",
          detail:
            "[43] Lozupone, C., & Knight, R. (2005). UniFrac: a new phylogenetic method for comparing microbial communities. Applied and Environmental Microbiology, 71(12), 8228-8235."
        },
        {
          key: "44",
          detail:
            "[44] Lozupone, C.A., Hamady, M., Kelley, S.T., and Knight, R. (2007). Quantitative and qualitative beta diversity measures lead to different insights into factors that structure microbial communities. Appl Environ Microbiol 73, 1576-1585."
        },
        {
          key: "45",
          detail:
            "[45] Magoc, T., and Salzberg, S.L. (2011). FLASH: fast length adjustment of short reads to improve genome assemblies. Bioinformatics 27, 2957-2963."
        },
        {
          key: "46",
          detail:
            "[46] Mahadevan, S., Shah, S.L., Marrie, T.J., and Slupsky, C.M. (2008). Analysis of metabolomic data using support vector machines. Analytical Chemistry 80(19), 7562-7570."
        },
        {
          key: "47",
          detail:
            "[47] McArdle, B.H., and Anderson, M.J. (2001). Fitting multivariate models to community data: a comment on distance-based redundancy analysis. Ecology 82, 290-297."
        },
        {
          key: "48",
          detail:
            "[48] Muegge, B.D., Kuczynski, J., Knights, D., Clemente, J.C., Gonzalez, A., Fontana, L., Henrissat, B., Knight, R., and Gordon, J.I. (2011). Diet drives convergence in gut microbiome functions across mammalian phylogeny and within humans. Science 332, 970-974."
        },
        {
          key: "49",
          detail:
            "[49] Nilsson, R. H. , Ryberg, M. , Kristiansson, E. , Abarenkov, K. , Larsson, K. H. , & Urmas Kõljalg. (2006). Taxonomic reliability of DNA sequences in public sequence databases: a fungal perspective. PLOS ONE, 1."
        },
        {
          key: "50",
          detail:
            "[50] Ondov, B.D., Bergman, N.H., and Phillippy, A.M. (2011). Interactive metagenomic visualization in a Web browser. Bmc Bioinformatics 12."
        },
        {
          key: "51",
          detail:
            "[51] Pielou, E. C. (1966). The measurement of diversity in different types of biological collections. Journal of Theoretical Biology 13, 131-144."
        },
        {
          key: "52",
          detail:
            "[52] Price, M.N., Dehal, P.S., and Arkin, A.P. (2009). FastTree: computing large minimum evolution trees with profiles instead of a distance matrix. Mol Biol Evol 26, 1641-1650."
        },
        {
          key: "53",
          detail:
            "[53] Quast, C., Pruesse, E., Yilmaz, P., Gerken, J., Schweer, T., Yarza, P., Peplies, J., and Gloeckner, F.O. (2013). The SILVA ribosomal RNA gene database project: improved data processing and web-based tools. Nucleic Acids Res 41, D590-D596."
        },
        {
          key: "54",
          detail:
            "[54] Ramette, A. (2007). Multivariate analyses in microbial ecology. FEMS Microbiol Ecol 62, 142-160"
        },
        {
          key: "55",
          detail:
            "[55] Rognes, T., Flouri, T., Nichols, B., Quince, C., & Mahé, F. (2016). Vsearch: a versatile open source tool for metagenomics. Peerj, 4(10)."
        },
        {
          key: "56",
          detail:
            "[56] Schloss, P.D., Westcott, S.L., Ryabin, T., Hall, J.R., Hartmann, M., Hollister, E.B., Lesniewski, R.A., Oakley, B.B., Parks, D.H., Robinson, C.J., et al. (2009). Introducing mothur: Open-Source, Platform-Independent, Community-Supported Software for Describing and Comparing Microbial Communities. Appl Environ Microbiol 75, 7537-7541."
        },
        {
          key: "57",
          detail:
            "[57] Segata, N., Izard, J., Waldron, L., Gevers, D., Miropolsky, L., Garrett, W.S., and Huttenhower, C. (2011). Metagenomic biomarker discovery and explanation. Genome Biol 12."
        },
        {
          key: "58",
          detail:
            "[58] Shannon, C.E. (1948a). A mathematical theory of communication. The Bell System Technical Journal 27, 379-423."
        },
        {
          key: "59",
          detail:
            "[59] Shannon, C.E. (1948b). A mathematical theory of communication. The Bell System Technical Journal 27, 623-656. "
        },
        {
          key: "60",
          detail:
            "[60] Shannon, P., Markiel, A., Ozier, O., Baliga, N.S., Wang, J.T., Ramage, D., Amin, N., Schwikowski, B., and Ideker, T. (2003). Cytoscape: A Software Environment for Integrated Models of Biomolecular Interaction Networks. Genome Res 13, 2498-2504. "
        },
        {
          key: "61",
          detail:
            "[61] Simpson, E.H. (1949). Measurement of Diversity. Nature 163, 688."
        },
        {
          key: "62",
          detail:
            "[62] Warton, D.I., Wright, S.T., and Wang, Y. (2012). Distance-based multivariate analyses confound location and dispersion effects. Methods in Ecology and Evolution 3, 89-101."
        },
        {
          key: "63",
          detail:
            "[63] White, J.R., Nagarajan, N., and Pop, M. (2009). Statistical Methods for Detecting Differentially Abundant Features in Clinical Metagenomic Samples. PLoS Comput Biol 5."
        },
        {
          key: "64",
          detail:
            "[64] Whittaker, R. H. (1960). Vegetation of the siskiyou mountains, oregon and california. Ecological Monographs, 30(4), 279-338."
        },
        {
          key: "65",
          detail:
            "[65] Whittaker, R. H. (1972). Evolution and measurement of species diversity. Taxon, 21(2-3), 213-251."
        },
        {
          key: "66",
          detail:
            "[66] Yatsunenko, T., Rey, F.E., Manary, M.J., Trehan, I., Dominguez-Bello, M.G., Contreras, M., Magris, M., Hidalgo, G., Baldassano, R.N., Anokhin, A.P., et al. (2012). Human gut microbiome viewed across age and geography. Nature 486, 222-227."
        },
        {
          key: "67",
          detail:
            "[67] Ye, Y., and Doak, T.G. (2009). A parsimony approach to biological pathway reconstruction/inference for genomes and metagenomes. Plos Computational Biology 5(8), e1000465."
        },
        {
          key: "68",
          detail:
            "[68] Zgadzaj, R., Garridooter, R., Jensen, D. B., Koprivova, A., Schulzelefert, P., & Radutoiu, S. (2016). Root nodule symbiosis in lotus japonicus drives the establishment of distinctive rhizosphere, root, and nodule bacterial communities. Proc Natl Acad Sci USA, 113(49)."
        }
      ]
    };
  }

  componentDidMount() {}

  render() {
    const { referenceList } = this.state;
    return (
      <div className="reference-container">
        <div className="details-content">
          <div className="top-title">参考文献</div>
          <div className="body-contents">
            {referenceList.map(item => {
              return <p key={item.key}>{item.detail}</p>;
            })}
          </div>
        </div>
      </div>
    );
  }
}

export default ReferencePage;
