import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import { Table } from "antd";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
const introduce_third = require("../../../image/introduce-third.png");
const introduce_fourth = require("../../../image/introduce-fourth.png");

const columns = [
  {
    title: "优先级",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Code",
    dataIndex: "code",
    key: "code",
    align: "center"
  },
  {
    title: "描述",
    dataIndex: "des",
    key: "des",
    align: "center"
  }
];

const data = [
  {
    key: "1",
    name: "1",
    code: "=",
    des: "内含子链完全匹配"
  },
  {
    key: "2",
    name: "2",
    code: "c",
    des: "包含"
  },
  {
    key: "3",
    name: "3",
    code: "j",
    des: "潜在的新转录本：至少有一个与已知转录本共享的可变剪切位点"
  },
  {
    key: "4",
    name: "4",
    code: "e",
    des:
      "一个外显子片段覆盖了一个已知外显子和至少10bp的已知内含子，可能是 mRNA 前体片段"
  },
  {
    key: "5",
    name: "5",
    code: "i",
    des: "转录本片段完全在一个已知内含子中"
  },
  {
    key: "6",
    name: "6",
    code: "o",
    des: "在外显子水平上基本覆盖一个已知转录本"
  },
  {
    key: "7",
    name: "7",
    code: "p",
    des: "可能是聚合酶产生的片段（包含在一个已知转录本的2k bases以内）"
  },
  {
    key: "8",
    name: "8",
    code: "r",
    des:
      "重复片段，当参考基因组序列有soft-masked碱基，并且转录本50%的碱基是小写时"
  },
  {
    key: "9",
    name: "9",
    code: "u",
    des: "未知片段，处在基因间区的转录本"
  },
  {
    key: "10",
    name: "10",
    code: "x",
    des: "外显子覆盖到已知基因的反链上"
  },
  {
    key: "11",
    name: "11",
    code: "s",
    des: "转录本的一个内含子覆盖到一个已知内含子的反链上，可能是比对错误导致的"
  },
  {
    key: "12",
    name: "12",
    code: "",
    des: "包含多种情况"
  }
];

const StructureIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="结构分析"
        secondTitle="结构分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              基于基因层面，可以通过将测序reads比对参考基因组进行表达量分析、表达差异分析和富集分析，而基于转录本层面则也可以进行一系列结构分析，如，新转录本鉴定、差异可变剪切等。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>转录本拼接</span>
          </div>
          <div className="introduce-content">
            <div>
              转录本是由基因通过转录形成的一种或多种可编码蛋白质的成熟的mRNA。对于二代转录组测序结果，基于参考基因组的有无情况，转录本的组装主要有两种方式：基于映射的组装和从头组装，在已有参考基因组的基础上，我们选择基于映射的组装方式，使用软件StringTie（
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://ccb.jhu.edu/software/stringtie/"
              >
                http://ccb.jhu.edu/software/stringtie/
              </a>
              ）将mapped reads进行组装拼接。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>新转录本分析</span>
          </div>
          <div className="introduce-content">
            <div>
              我们将拼接得到的转录本序列与已知转录本进行比较，获得没有注释信息的转录本，将
              Class Code 为"j", "i","u"的转录本作为新转录本，"x"
              可能为已知转录本的反义转录本，因此也作为新转录本，对所有新转录本进行功能注释。
            </div>
            <div>
              Class Code 是 Stringtie
              给予拼接后的转录本与已知基因和转录本的位置关系的描述，具体见下表：
            </div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                bordered
              />
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>UTR优化分析</span>
          </div>
          <div className="introduce-content">
            <div>
              UTR(Untranslated Regions)，即非翻译区，5′
              UTR是指成熟mRNA位于编码区（CDS）上游不被翻译为蛋白质的区域，同理3′
              UTR是CDS下游的非翻译区。UTR包含了基因的调控元件，主要用于调节基因的表达过程。
            </div>
            <div>
              我们检查基因CDS 上游和下游的 Reads 覆盖区域作为候选 UTR
              区域。通过与已有的 UTR 注释信息比较，列出新发现的可能存在的 UTR
              区域。对于研究较少的物种，新发现的 UTR
              区域可以优化基因结构，从而完善它们的基因注释信息。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>差异可变剪切分析</span>
          </div>
          <div className="introduce-content">
            <div>
              可变剪切（Alternative
              Splicing，AS）指有些基因的一个mRNA前体通过不同的剪接方式（选择不同的剪接位点）产生不同的mRNA剪接异构体。它是一种在真核生物中非常普遍的基因表达方式，是调节基因表达和产生蛋白组多样性的重要原因。可变剪切研究可分为两个层面：1、对可变剪切异构体的预测（定性）；2、对可变剪切异构体相对表达量变化的研究（定量），后者往往是实际研究的关注点。
            </div>
            <div>
              差异可变剪切，是指在鉴定到可变剪切事件的基础上，对可变剪切产生的转录本进行定量，随后根据比较分组方式进行差异分析，鉴定两组样品在某一剪切位点是否发生差异可变剪切。概况地说，差异可变剪切分析包含以下4个步骤：1、转录本组装；2、可变剪切事件识别；3、可变剪切转录本定量；4、差异分析。
            </div>
            <div>
              我们用rMATS（http://rnaseq-mats.sourceforge.net/index.html）软件进行差异可变剪切分析。该软件可识别的可变剪切事件有5种：分别是
              skipped exon (SE) 跳过外显子，alternative 5′ splice site (A5SS)
              外显子3′剪切位点可变（即其后的内含子的5′剪切位点可变），alternative
              3′ splice site (A3SS)
              外显子5′可变剪切（即其前的内含子的3′剪切位点可变），mutually
              exclusive exons (MXE) 互斥外显子和retained intron (RI)
              保留内含子。图示如下：
            </div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={introduce_third} alt="introduce_third" />
            </div>
            <div>
              rMATS 的定量方式有两种，一种是 Junction
              counts，只用到了跨越剪接位点的 Reads；另外一种是 Reads On Target
              And Junction Counts，考虑到了比对到剪接片段的所有
              Reads。一般情况下，比较两组样品的差异可变剪接只需 Junction
              counts的结果。这里我们给 Junction counts
              的结果。rMATS的统计原理为：ф= (I/LI) / (I/LI + S/LS) 。
            </div>
            <div>
              ф（exoninclusion
              level）用来定量可变剪切，即包含可变剪切事件区域的转录本在包含和跳过可变剪切事件区域的转录本中的百分比。△ф
              （△ф = | ф1- ф2 |）和 FDR
              值用来确认两组样品间是否存在差异可变剪切，ф1 和 ф2
              分别为两组样品的 exon inclusion level，当满足 △ф &gt;5% 且 FDR
              &lt;=1% 时，认为两组样品在该剪切位点发生了差异可变剪切。
            </div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={introduce_fourth} alt="introduce_fourth" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StructureIntroduce;
