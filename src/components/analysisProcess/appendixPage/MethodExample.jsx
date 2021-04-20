import React from "react";
import { message } from "antd";
import { storageFn } from "../../../utils/utils";
import { history } from "../../../App";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}

const MethodExample = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">方法描述示例</div>
          <div className="content-body-details">
            <div className="article-container-title">DADA2 去噪</div>
            <p className="article-container">
              Microbiome bioinformatics were performed with QIIME 2 2019.4
              (Bolyen et al. 2018) with slight modification according to the
              official tutorials (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://docs.qiime2.org/2019.4/tutorials/"
              >
                https://docs.qiime2.org/2019.4/tutorials/
              </a>
              ). Briefly, raw sequence data were demultiplexed using the demux
              plugin following by primers cutting with cutadapt plugin (Martin,
              M., 2011). Sequences were then quality filtered, denoised, merged
              and chimera removed using the DADA2 plugin (Callahan et al. 2016).
              Non-singleton amplicon sequence variants (ASVs) were aligned with
              mafft (Katoh et al. 2002) and used to construct a phylogeny with
              fasttree2 (Price et al. 2010). Alpha-diversity metrics (Chao1
              (Chao, 1984), Observed species, Shannon (Shannon, 1948a, b),
              Simpson (Simpson, 1949), Faith’s PD (Faith, 1992), Pielou’s
              evenness (Pielou, 1966) and Good’s coverage (Good, 1953)), beta
              diversity metrics (weighted UniFrac (Lozupone et al. 2007),
              unweighted UniFrac (Lozupone et al. 2005), Jaccard distance, and
              Bray-Curtis dissimilarity) were estimated using the diversity
              plugin with samples were rarefied to XXX sequences per sample.
              Taxonomy was assigned to ASVs using the classify-sklearn naïve
              Bayes taxonomy classifier in feature-classifier plugin (Bokulich
              et al. 2018a) against the Greengenes 13_8 99% OTUs reference
              sequences (McDonald et al. 2012).
            </p>
          </div>
          <div className="content-body-details">
            <div className="article-container-title">Vsearch聚类</div>
            <p className="article-container">
              Microbiome bioinformatics were mainly performed with QIIME 2
              2019.4 (Bolyen et al. 2018) while the OTU clustering procedure
              following the Vsearch (v2.13.4) (Rognes et al., 2016) pipeline
              described here (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline"
              >
                https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline
              </a>
              ). Briefly, raw sequence data were demultiplexed using the demux
              plugin followed by primers cutting with cutadapt plugin (Martin,
              M., 2011). Sequences were then merged，filtered and dereplicated
              using functions of fastq_mergepairs, fastq_filter, and
              derep_fulllength in Vsearch. All the unique sequences were then
              clustered at 98% (via cluster_size) followed by chimera removing
              (via uchime_denovo). At last, the non-chimera sequences were
              re-clustered at 97% to generate OTU representive sequences and OTU
              table。Representive sequences were aligned with mafft (Katoh et
              al. 2002) and used to construct a phylogeny with fasttree2 (Price
              et al. 2010). Alpha-diversity metrics (Chao1 (Chao, 1984),
              Observed species, Shannon (Shannon, 1948a, b), Simpson (Simpson,
              1949), Faith’s PD (Faith, 1992), Pielou’s evenness (Pielou, 1966)
              and Good’s coverage (Good, 1953)), beta diversity metrics
              (weighted UniFrac (Lozupone et al. 2007), unweighted UniFrac
              (Lozupone et al. 2005), Jaccard distance, and Bray-Curtis
              dissimilarity) were estimated using the diversity plugin with
              samples were rarefied to XXX sequences per sample. Taxonomy was
              assigned to ASVs using the classify-sklearn naïve Bayes taxonomy
              classifier in feature-classifier plugin (Bokulich et al. 2018a)
              against the Silva v132 99% OTUs reference sequences (Quast et al.,
              2013).
            </p>
            <p className="article-container">
              注：以上方法描述示例仅供参考。也可参见QIIME2官方示例(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://docs.qiime2.org/2019.7/citation/"
              >
                https://docs.qiime2.org/2019.7/citation/
              </a>
              )。
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">Vsearch聚类</div>
            <p className="article-container">
              [1] Benjamini Y, Hochberg Y. Controlling the false discovery rate:
              a practical and powerful approach to multiple testing. J R Stat
              Soc Series B Stat Methodol. 1995; 57:289‐300.
            </p>
            <p className="article-container">
              [2] Bokulich NA, Kaehler BD, Rideout JR, et al. Optimizing
              taxonomic classification of marker‐gene amplicon sequences with
              QIIME 2’s q2‐feature‐classifier plugin. Microbiome. 2018a;6:90.
            </p>
            <p className="article-container">
              [3] Bokulich NA, Dillon MR, Zhang Y, et al. q2‐longitudinal:
              Longitudinal and paired‐sample analyses of microbiome data.
              mSystems. 2018b;3:e00219‐e318.
            </p>
            <p className="article-container">
              [4] Bolyen E, Rideout JR, Dillon MR, et al. QIIME 2: reproducible,
              interactive, scalable, and extensible microbiome data science.
              PeerJ Preprints. 2018;6:e27295v2.
            </p>
            <p className="article-container">
              [5] Bray JR, Curtis JT. An ordination of upland forest communities
              of southern Wisconsin. Ecol Monogr. 1957;27:325-349
            </p>
            <p className="article-container">
              [6] Callahan BJ, McMurdie PJ, Rosen MJ, et al. DADA2:
              high‐resolution sample inference from Illumina amplicon data. Nat
              Methods. 2016;13:581‐583.
            </p>
            <p className="article-container">
              [7] Faith DP. Conservation evaluation and phylogenetic diversity.
              Biol Cons. 1992;61:1‐10.
            </p>
            <p className="article-container">
              [8] Katoh K, Misawa K, Kuma K, et al. MAFFT: a novel method for
              rapid multiple sequence alignment based on fast Fourier transform.
              Nucleic Acids Res. 2002;30:3059‐3066.
            </p>
            <p className="article-container">
              [9] Lozupone CA, Hamady M, Kelley ST, et al. Quantitative and
              qualitative beta diversity measures lead to different insights
              into factors that structure microbial communities. Appl Environ
              Microbiol. 2007; 73:1576‐1585.
            </p>
            <p className="article-container">
              [10] Lozupone C, Knight R. UniFrac: a new phylogenetic method for
              comparing microbial communities. Appl Environ Microbiol. 2005;
              71:8228‐8235.
            </p>
            <p className="article-container">
              [11] Marcel Martin. Cutadapt removes adapter sequences from
              high-throughput sequencing reads. EMBnet. 2011; 17(1):pp–10.
            </p>
            <p className="article-container">
              [12] McDonald D, Price MN, Goodrich J, et al. An improved
              Greengenes taxonomy with explicit ranks for ecological and
              evolutionary analyses of bacteria and archaea. ISME J. 2012;
              6:610-618.
            </p>
            <p className="article-container">
              [13] Price MN, Dehal PS, Arkin AP. FastTree 2–approximately
              maximum‐likelihood trees for large alignments. PLoS ONE.
              2010;5:e9490.
            </p>
            <p className="article-container">
              [14] Quast C, Pruesse E, Yilmaz P, et al. The SILVA ribosomal RNA
              gene database project: improved data processing and web-based
              tools. Nucleic Acids Res. 2013; 41:590-596.
            </p>
            <p className="article-container">
              [15] Rognes, T, Flouri T, Nichols B, et al. Vsearch: a versatile
              open source tool for metagenomics. Peerj. 2016; 4(10).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MethodExample;
