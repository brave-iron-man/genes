import React, { Component } from "react";
import "../../style/referencePage";

class TransReferencePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      referenceList: [
        {
          key: "1",
          detail:
            "[1] Tatusov RL, Fedorova ND, Jackson JD, Jacobs AR, Kiryutin B, Koonin EV, Krylov DM, Mazumder R, Mekhedov SL, Nikolskaya AN, Rao BS, Smirnov S, Sverdlov AV, Vasudevan S, Wolf YI, Yin JJ, Natale DA. The COG database: an updated version includes eukaryotes[J]. BMC Bioinformatics. 2003 Sep 11,4:41. "
        },
        {
          key: "2",
          detail:
            "[2] Powell S, Szklarczyk D, Trachana K, Roth A, Kuhn M, Muller J, Arnold R, Rattei T, Letunic I, Doerks T, Jensen LJ, von Mering C, Bork P. eggNOG v3.0: orthologous groups covering 1133 organisms at 41 different taxonomic ranges[J]. Nucleic Acids Res. Epub 2011 Nov 16; PubMed 22096231. "
        },
        {
          key: "3",
          detail:
            "[3] The Gene Ontology Consortium, Michael Ashburner, Catherine A. Ball, Judith A. Blake, David Botstein, Heather Butler, J. Michael Cherry, Allan P. Davis, Kara Dolinski, Selina S. Dwight, Janan T. Eppig, Midori A. Harris, David P. Hill, Laurie Issel-Tarver, Andrew Kasarskis, Suzanna Lewis, John C. Matese, Joel E. Richardson, Martin Ringwald, Gerald M. Rubin, and Gavin Sherlock. Gene Ontology: tool for the unification of biology[J]. Nat Genet. 2000 May, 25（1）: 25–29."
        },
        {
          key: "4",
          detail:
            "[4] Minoru Kanehisa,* Susumu Goto, Shuichi Kawashima, Yasushi Okuno, and Masahiro Hattori. The KEGG resource for deciphering the genome[J]. Nucleic Acids Res. 2004 January 1; 32（Database issue）: D277–D280. "
        },
        {
          key: "5",
          detail:
            "[5] Zhou L., Chen J., Li Z., Li X., Hu X., et al. (2010). Integrated profiling of microRNAs and mRNAs: microRNAs located on Xq27.3 associate with clear cell renal cell carcinoma. PLoS One 5: e15224."
        },
        {
          key: "6",
          detail:
            "[6] Michael I Love,Wolfgang Huber,Simon Anders.(2014).Moderated estimation of fold change and dispersion for RNA-seq data with DESeq2.Genome Biology."
        },
        {
          key: "7",
          detail:
            "[7] Wang L., Feng Z., Wang X., Wang X., Zhang X. (2010). DEGseq: an R package for identifying differentially expressed genes from RNA-seq data. Bioinformatics 26, 136-8. "
        },
        {
          key: "8",
          detail:
            "[8] Kanehisa M, Araki M, Goto S, Hattori M, Hirakawa M, et al. (2008). KEGG for linking genomes to life and the environment. Nucleic Acids researpartA_ch16:D480–484."
        },
        {
          key: "9",
          detail:
            "[9] Trapnell C, Hendrickson DG, Sauvageau M, Goff L, Rinn JL, Pachter L: Differential analysis of gene regulation at transcript resolution with RNA-seq. Nature biotechnology 2013, 31(1):46-53. "
        },
        {
          key: "10",
          detail:
            "[10] Gotz S, Garcia-Gomez JM, Terol J, Williams TD, Nagaraj SH, Nueda MJ, Robles M, Talon M, Dopazo J, Conesa A: High-throughput functional annotation and data mining with the Blast2GO suite. Nucleic acids research 2008, 36(10):3420-3435. "
        },
        {
          key: "11",
          detail:
            "[11] Moriya Y, Itoh M, Okuda S, Yoshizawa AC, Kanehisa M: KAAS: an automatic genome annotation and pathway reconstruction server. Nucleic acids research 2007, 35(Web Server issue):W182-185."
        },
        {
          key: "12",
          detail:
            "[12] Rogers MF, Thomas J, Reddy AS, Ben-Hur A: SpliceGrapher: detecting patterns of alternative splicing from RNA-Seq data in the context of gene models and EST data. Genome Biol. 2012, 13(1):R4."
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

export default TransReferencePage;
