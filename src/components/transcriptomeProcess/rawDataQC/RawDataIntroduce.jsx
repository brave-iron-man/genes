import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const RawDataIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="原始数据处理与质控"
        secondTitle="原始数据处理与质控分析介绍"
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
              Data），即下机数据。我们对每个样品的下机数据（Raw
              Data）分别进行统计，包括样品名、 Q30 、模糊碱基所占百分比、以及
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
              Reads，这些序列会对后续的信息分析造成很大的干扰，因此需要对测序数据进行进一步过滤。数据过滤的标准主要包括：
            </div>
            <div>
              1）采用 Cutadapt 去除 3' 端的接头，去除的部分与已知接头有至少 10
              bp Overlap （AGATCGGAAG），允许 20% 碱基错配；
            </div>
            <div>2）去除平均质量分数低于 Q20 的 Reads；</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>碱基质量分布</span>
          </div>
          <div className="introduce-content">
            <div>
              测序错误率受测序仪本身、测序试剂、样品等多个因素共同影响。 对于
              RNASeq 技术，测序错误率分布具有两个特点：
            </div>
            <div>
              1）测序错误率会随着测序序列的长度增加而升高，这是由测序过程中化学试剂的消耗导致的，是
              Illumina 高通量测序平台都具有的特征；
            </div>
            <div>
              2）前6个碱基的位置（即建库过程中反转录所需要的随机引物的长度）也会发生较高的测序错误率，这种错误是由随机引物和
              RNA 模板的不完全结合引起的。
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
            <span>碱基含量分布</span>
          </div>
          <div className="introduce-content">
            <div>
              碱基含量分布一般用于检测有无AT、GC分离现象。对于RNASeq来说，鉴于序列打断的随机性和G/C、A/T含量分别相等的原则，理论上每个测序循环中的GC含量相等、AT含量相等(如果是链特异性建库，可能会出现AT分离和/或GC分离)，且在整个测序过程基本稳定不变，呈水平线。但在现有的高通量测序技术中，反转录合成
              cDNA
              时所用的6bp的随机引物会引起前几个位置的核苷酸组成存在一定的偏好性，这种波动属于正常情况。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Reads平均质量分布</span>
          </div>
          <div className="introduce-content">
            <div>
              Reads
              平均质量分布主要用来检测测序数据的平均质量分布情况。峰尖代表主体
              Reads
              测序质量，峰宽表示整体测序质量分布，较大峰宽或者前拖尾峰表示测序数据的部分数据质量偏低，峰尖对应值较低表明整体测序结果较差，如果没有峰尖，则表示
              Reads 整体质量很好。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default RawDataIntroduce;
