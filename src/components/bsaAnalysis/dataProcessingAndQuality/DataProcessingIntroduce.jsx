import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
const monitoringCallback = () => {};

const DataProcessingIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="数据处理与质控"
        secondTitle="分析介绍"
        monitoringCallback={monitoringCallback}
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>数据整理</span>
          </div>
          <div className="introduce-content">
            <div>
              样品经过上机测序，得到图像文件，由测序平台自带软件进行转化，生成 FASTQ 的原始数据（Raw
              Data），即下机原始数据。我们对每个样品的下机数据（Raw
              Data）分别进行统计，包括样品名、 GC含量 、模糊碱基所占百分比、以及
              Q20(%) 和 Q30(%) 。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>数据过滤</span>
          </div>
          <div className="introduce-content">
            <div>
              测序数据包含一些带接头 、低质量的
              Reads，这些序列会对后续的信息分析造成很大的干扰，因此需要对测序数据进行进一步过滤。采用FastQC（[
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://www.bioinformatics.babraham.ac.uk/projects/fastqc"
              >
                http://www.bioinformatics.babraham.ac.uk/projects/fastqc
              </a>
              ]）对数据进行质量控制。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>碱基平均质量分布</span>
          </div>
          <div className="introduce-content">
            <div>
              测序错误率受测序仪本身、测序试剂、样品等多个因素共同影响。 对于
              基因组测序 技术，测序错误率分布具有如下特点：
            </div>
            <div>
              测序错误率会随着测序序列的长度增加而升高，这是由测序过程中化学试剂的消耗导致的，是
              Illumina 高通量测序平台都具有的特征；
            </div>
            <div>
              我们用测序数据的单碱基质量分布图评价单个位置的碱基质量。一般而言，Reads
              的 5’端和
              3’端的碱基质量较低，中间部分的碱基质量较高。大部分序列的碱基质量在20以上，代表测序质量较好。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>碱基平均错误率分布</span>
          </div>
          <div className="introduce-content">
            <div>
              测序错误率是由每个碱基的测序 Phred 值（Phred score, Qphred）通过公式一转化得到的。主要用来评价测序数据的预期出现测序错误的概率。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>碱基含量分布</span>
          </div>
          <div className="introduce-content">
            <div>
              碱基含量（Base content）分布主要用于检测测序数据是否存在AT、GC分离现象。理论上每个测序循环中的GC含量相等、AT含量相等，且在整个测序过程基本稳定不变，呈水平线。但在现有的高通量测序技术中，对基于Illumina测序平台的基因组测序中，基因组片段化过程中前几个位置的核苷酸组成表现出一定的偏好性，而这种偏好性与测序的物种和实验室环境无关，但会影响基因组测序的均一化程度。除此之外，其余位置四种碱基的出现频率应该是接近的。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DataProcessingIntroduce;
